package com.beaprogrammer.common.error;

import com.beaprogrammer.curriculum.Lang;

import java.util.Map;

/**
 * Business exception whose message is user-safe and is returned verbatim in the error envelope.
 * Never put internal details (SQL, paths, stack info) into the message.
 */
public class ApiException extends RuntimeException {

    private final ErrorCode code;
    private final transient Map<String, String> fields;

    public ApiException(ErrorCode code, String message) {
        this(code, message, null);
    }

    public ApiException(ErrorCode code, String message, Map<String, String> fields) {
        super(message == null ? code.defaultMessage() : message);
        this.code = code;
        this.fields = fields;
    }

    public ErrorCode code() {
        return code;
    }

    public Map<String, String> fields() {
        return fields;
    }

    /** Bangla names of the things that can be "not found"; an unknown name is shown as it is. */
    private static final Map<String, String> NOUNS_BN = Map.ofEntries(
            Map.entry("Track", "ট্র্যাক"),
            Map.entry("Lesson", "লেসন"),
            Map.entry("Challenge", "চ্যালেঞ্জ"),
            Map.entry("Project", "প্রজেক্ট"),
            Map.entry("Snippet", "স্নিপেট"),
            Map.entry("Question", "প্রশ্ন"),
            Map.entry("Interview bank", "ইন্টারভিউ প্রশ্নব্যাংক"),
            Map.entry("Exercise", "এক্সারসাইজ"),
            Map.entry("Resource", "রিসোর্স"),
            Map.entry("Conversation", "কথোপকথন"),
            Map.entry("Scheduled item", "সূচির আইটেম"),
            Map.entry("Profile", "প্রোফাইল"),
            Map.entry("Milestone", "মাইলস্টোন"));

    public static ApiException notFound(String what) {
        return new ApiException(ErrorCode.NOT_FOUND, Lang.pick(what + " not found.",
                NOUNS_BN.getOrDefault(what, what) + " পাওয়া যায়নি।"));
    }

    public static ApiException forbidden(String message) {
        return new ApiException(ErrorCode.FORBIDDEN, message);
    }

    public static ApiException forbidden() {
        return new ApiException(ErrorCode.FORBIDDEN, null);
    }

    public static ApiException badRequest(String message) {
        return new ApiException(ErrorCode.BAD_REQUEST, message);
    }

    public static ApiException conflict(String message) {
        return new ApiException(ErrorCode.CONFLICT, message);
    }

    public static ApiException unauthorized(String message) {
        return new ApiException(ErrorCode.UNAUTHORIZED, message);
    }

    public static ApiException validation(String field, String message) {
        return new ApiException(ErrorCode.VALIDATION_FAILED, ErrorCode.VALIDATION_FAILED.defaultMessage(), Map.of(field, message));
    }
}
