package com.beaprogrammer.security;

import com.beaprogrammer.common.error.ApiException;
import com.beaprogrammer.common.error.ErrorCode;
import org.springframework.stereotype.Component;

/** Throws 429 when a caller exceeds a per-minute budget for an expensive action. */
@Component
public class RateLimitGuard {

    private final RateLimiter limiter;

    public RateLimitGuard(RateLimiter limiter) {
        this.limiter = limiter;
    }

    public void check(String action, String key, int perMinute) {
        if (!limiter.tryAcquire(action + "|" + key, perMinute)) {
            throw new ApiException(ErrorCode.RATE_LIMITED, com.beaprogrammer.curriculum.Lang.pick(
                    "Too many requests - please wait a few seconds and try again.",
                    "খুব বেশি রিকোয়েস্ট পাঠানো হয়েছে - অনুগ্রহ করে কয়েক সেকেন্ড অপেক্ষা করে আবার চেষ্টা করুন।"));
        }
    }
}
