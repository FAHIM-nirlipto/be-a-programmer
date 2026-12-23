package com.beaprogrammer.curriculum;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;
import java.util.Locale;

/**
 * The content language of the current request. The web app sends {@code X-Lang: bn} when the learner switched to
 * Bangla; {@link CurriculumService#get()} then answers with the Bangla view of the curriculum. Anything that runs
 * outside a request (startup, background work) sees English.
 */
public final class Lang {

    public static final String DEFAULT = "en";
    /** Languages with translation overlays in curriculum/ (besides English). */
    public static final List<String> TRANSLATIONS = List.of("bn");
    public static final String HEADER = "X-Lang";

    private static final ThreadLocal<String> CURRENT = new ThreadLocal<>();

    private Lang() {
    }

    public static String current() {
        String l = CURRENT.get();
        return l == null ? DEFAULT : l;
    }

    /**
     * A text the server writes itself (feedback, missions, mentor knowledge): {@code Lang.pick("Well done", "দারুণ")}
     * answers in the language of the current request. Keep both texts next to each other so they stay in step.
     */
    public static String pick(String english, String bangla) {
        return "bn".equals(current()) && bangla != null && !bangla.isBlank() ? bangla : english;
    }

    /** Normalises any input to a supported language code; unknown or missing values mean English. */
    public static String normalize(String raw) {
        if (raw == null) {
            return DEFAULT;
        }
        String l = raw.trim().toLowerCase(Locale.ROOT);
        return TRANSLATIONS.contains(l) ? l : DEFAULT;
    }

    /** Runs {@code body} with the given language (used by tests and by code that has no HTTP request). */
    public static <T> T with(String lang, java.util.function.Supplier<T> body) {
        String before = CURRENT.get();
        CURRENT.set(normalize(lang));
        try {
            return body.get();
        } finally {
            if (before == null) {
                CURRENT.remove();
            } else {
                CURRENT.set(before);
            }
        }
    }

    @Component
    @Order(Ordered.HIGHEST_PRECEDENCE + 10)
    public static class Filter extends OncePerRequestFilter {
        @Override
        protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
                throws ServletException, IOException {
            String header = request.getHeader(HEADER);
            CURRENT.set(normalize(header));
            try {
                chain.doFilter(request, response);
            } finally {
                CURRENT.remove();
            }
        }
    }
}
