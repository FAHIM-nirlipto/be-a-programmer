package com.beaprogrammer.common.error;

import com.beaprogrammer.curriculum.Lang;
import org.springframework.http.HttpStatus;

public enum ErrorCode {
    VALIDATION_FAILED(HttpStatus.BAD_REQUEST, "Some fields are invalid.", "কিছু ঘরের তথ্য সঠিক নয়।"),
    BAD_REQUEST(HttpStatus.BAD_REQUEST, "The request could not be processed.", "অনুরোধটি প্রক্রিয়া করা যায়নি।"),
    UNAUTHORIZED(HttpStatus.UNAUTHORIZED, "Authentication is required.", "আগে লগইন করতে হবে।"),
    FORBIDDEN(HttpStatus.FORBIDDEN, "You are not allowed to do that.", "এই কাজটি করার অনুমতি আপনার নেই।"),
    NOT_FOUND(HttpStatus.NOT_FOUND, "Not found.", "পাওয়া যায়নি।"),
    CONFLICT(HttpStatus.CONFLICT, "This conflicts with the current state.", "বর্তমান অবস্থার সঙ্গে এটি সাংঘর্ষিক।"),
    PAYLOAD_TOO_LARGE(HttpStatus.PAYLOAD_TOO_LARGE, "The file is too large.", "ফাইলটি অনেক বড়।"),
    UNSUPPORTED_MEDIA(HttpStatus.UNSUPPORTED_MEDIA_TYPE, "This file type is not supported.", "এই ধরনের ফাইল সাপোর্ট করা হয় না।"),
    RATE_LIMITED(HttpStatus.TOO_MANY_REQUESTS, "Too many requests. Please slow down.",
            "খুব বেশি অনুরোধ আসছে। অনুগ্রহ করে একটু ধীরে করুন।"),
    INTERNAL_ERROR(HttpStatus.INTERNAL_SERVER_ERROR, "Something went wrong on our side.", "আমাদের দিকে কিছু একটা সমস্যা হয়েছে।");

    private final HttpStatus status;
    private final String defaultMessage;
    private final String defaultMessageBn;

    ErrorCode(HttpStatus status, String defaultMessage, String defaultMessageBn) {
        this.status = status;
        this.defaultMessage = defaultMessage;
        this.defaultMessageBn = defaultMessageBn;
    }

    public HttpStatus status() {
        return status;
    }

    /** The message in the language of the current request (English outside a request). */
    public String defaultMessage() {
        return Lang.pick(defaultMessage, defaultMessageBn);
    }
}
