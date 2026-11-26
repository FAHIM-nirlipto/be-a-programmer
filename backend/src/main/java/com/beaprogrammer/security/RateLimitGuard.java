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
            throw new ApiException(ErrorCode.RATE_LIMITED, "Too many requests - please wait a few seconds and try again.");
        }
    }
}
