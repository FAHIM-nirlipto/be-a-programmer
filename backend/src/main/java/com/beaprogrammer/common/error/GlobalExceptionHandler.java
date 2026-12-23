package com.beaprogrammer.common.error;

import jakarta.validation.ConstraintViolationException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authorization.AuthorizationDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.validation.FieldError;
import org.springframework.web.HttpMediaTypeNotSupportedException;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingRequestCookieException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.HandlerMethodValidationException;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.multipart.MultipartException;
import org.springframework.web.multipart.support.MissingServletRequestPartException;
import org.springframework.web.servlet.resource.NoResourceFoundException;

import com.beaprogrammer.curriculum.Lang;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Maps every exception to the contract error envelope. Internal messages are never exposed. */
@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(ApiException.class)
    public ResponseEntity<ErrorBody> handleApi(ApiException ex) {
        return build(ex.code(), ex.getMessage(), ex.fields());
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorBody> handleInvalid(MethodArgumentNotValidException ex) {
        Map<String, String> fields = new LinkedHashMap<>();
        for (FieldError fe : ex.getBindingResult().getFieldErrors()) {
            fields.putIfAbsent(fe.getField(), fieldMessage(fe.getDefaultMessage()));
        }
        ex.getBindingResult().getGlobalErrors().forEach(ge ->
                fields.putIfAbsent(ge.getObjectName(), fieldMessage(ge.getDefaultMessage())));
        return build(ErrorCode.VALIDATION_FAILED, null, fields);
    }

    @ExceptionHandler(HandlerMethodValidationException.class)
    public ResponseEntity<ErrorBody> handleMethodValidation(HandlerMethodValidationException ex) {
        Map<String, String> fields = new LinkedHashMap<>();
        ex.getParameterValidationResults().forEach(r -> {
            String name = r.getMethodParameter().getParameterName();
            r.getResolvableErrors().forEach(e -> fields.putIfAbsent(name == null ? "param" : name,
                    fieldMessage(e.getDefaultMessage())));
        });
        return build(ErrorCode.VALIDATION_FAILED, null, fields);
    }

    @ExceptionHandler(ConstraintViolationException.class)
    public ResponseEntity<ErrorBody> handleConstraint(ConstraintViolationException ex) {
        Map<String, String> fields = new LinkedHashMap<>();
        ex.getConstraintViolations().forEach(v -> {
            String path = v.getPropertyPath().toString();
            String leaf = path.contains(".") ? path.substring(path.lastIndexOf('.') + 1) : path;
            fields.putIfAbsent(leaf, fieldMessage(v.getMessage()));
        });
        return build(ErrorCode.VALIDATION_FAILED, null, fields);
    }

    @ExceptionHandler({HttpMessageNotReadableException.class, MissingServletRequestParameterException.class,
            MethodArgumentTypeMismatchException.class, MissingServletRequestPartException.class,
            MissingRequestCookieException.class})
    public ResponseEntity<ErrorBody> handleBadRequest(Exception ex) {
        return build(ErrorCode.BAD_REQUEST, null, null);
    }

    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<ErrorBody> handleTooLarge(MaxUploadSizeExceededException ex) {
        return build(ErrorCode.PAYLOAD_TOO_LARGE, null, null);
    }

    @ExceptionHandler(MultipartException.class)
    public ResponseEntity<ErrorBody> handleMultipart(MultipartException ex) {
        return build(ErrorCode.BAD_REQUEST, Lang.pick("The upload could not be read.", "আপলোড করা ফাইলটি পড়া যায়নি।"), null);
    }

    @ExceptionHandler(HttpMediaTypeNotSupportedException.class)
    public ResponseEntity<ErrorBody> handleMediaType(HttpMediaTypeNotSupportedException ex) {
        return build(ErrorCode.UNSUPPORTED_MEDIA, Lang.pick("Unsupported content type.", "এই কনটেন্ট টাইপ সাপোর্ট করা হয় না।"), null);
    }

    @ExceptionHandler(HttpRequestMethodNotSupportedException.class)
    public ResponseEntity<ErrorBody> handleMethod(HttpRequestMethodNotSupportedException ex) {
        return ResponseEntity.status(HttpStatus.METHOD_NOT_ALLOWED).contentType(MediaType.APPLICATION_JSON)
                .body(ErrorBody.of(ErrorCode.BAD_REQUEST, Lang.pick("Method not allowed.", "এই মেথডটি অনুমোদিত নয়।"), null));
    }

    @ExceptionHandler(NoResourceFoundException.class)
    public ResponseEntity<ErrorBody> handleNoResource(NoResourceFoundException ex) {
        return build(ErrorCode.NOT_FOUND, null, null);
    }

    @ExceptionHandler({AccessDeniedException.class, AuthorizationDeniedException.class})
    public ResponseEntity<ErrorBody> handleDenied(Exception ex) {
        return build(ErrorCode.FORBIDDEN, null, null);
    }

    @ExceptionHandler(AuthenticationException.class)
    public ResponseEntity<ErrorBody> handleAuth(AuthenticationException ex) {
        return build(ErrorCode.UNAUTHORIZED, null, null);
    }

    @ExceptionHandler({DataIntegrityViolationException.class, OptimisticLockingFailureException.class})
    public ResponseEntity<ErrorBody> handleConflict(Exception ex) {
        log.info("Conflict: {}", ex.getClass().getSimpleName());
        return build(ErrorCode.CONFLICT, null, null);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorBody> handleUnexpected(Exception ex) {
        log.error("Unhandled exception", ex);
        return build(ErrorCode.INTERNAL_ERROR, null, null);
    }

    /** Bangla for the validation messages this API produces (annotation messages are compile-time constants). */
    private static final Map<String, String> FIELD_MESSAGES_BN = Map.ofEntries(
            Map.entry("is invalid", "সঠিক নয়"),
            Map.entry("must not be blank", "ফাঁকা রাখা যাবে না"),
            Map.entry("must not be empty", "ফাঁকা রাখা যাবে না"),
            Map.entry("must not be null", "দিতেই হবে"),
            Map.entry("must be a well-formed email address", "সঠিক ইমেইল ঠিকানা হতে হবে"),
            Map.entry("must be an http(s) URL", "একটি http(s) URL হতে হবে"),
            Map.entry("may contain letters, digits, dot, dash and underscore",
                    "এতে শুধু অক্ষর, সংখ্যা, ডট, ড্যাশ ও আন্ডারস্কোর থাকতে পারবে"),
            Map.entry("must be at least 8 characters", "কমপক্ষে ৮ অক্ষরের হতে হবে"));
    private static final Pattern SIZE_BETWEEN = Pattern.compile("^(?:size|length) must be between (\\d+) and (\\d+)$");
    private static final Pattern MIN_VALUE = Pattern.compile("^must be greater than or equal to (-?\\d+)$");
    private static final Pattern MAX_VALUE = Pattern.compile("^must be less than or equal to (-?\\d+)$");

    /** A field message in the request language. English requests get exactly the original text. */
    static String fieldMessage(String message) {
        String en = message == null ? "is invalid" : message;
        if (!"bn".equals(Lang.current())) {
            return en;
        }
        String known = FIELD_MESSAGES_BN.get(en);
        if (known != null) {
            return known;
        }
        Matcher m = SIZE_BETWEEN.matcher(en);
        if (m.matches()) {
            return "দৈর্ঘ্য " + m.group(1) + " থেকে " + m.group(2) + "-এর মধ্যে হতে হবে";
        }
        m = MIN_VALUE.matcher(en);
        if (m.matches()) {
            return "কমপক্ষে " + m.group(1) + " হতে হবে";
        }
        m = MAX_VALUE.matcher(en);
        if (m.matches()) {
            return "সর্বোচ্চ " + m.group(1) + " হতে পারবে";
        }
        return en;
    }

    private ResponseEntity<ErrorBody> build(ErrorCode code, String message, Map<String, String> fields) {
        return ResponseEntity.status(code.status()).contentType(MediaType.APPLICATION_JSON)
                .body(ErrorBody.of(code, message, fields));
    }
}
