package com.beaprogrammer.studentmanagement.security;

import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

/**
 * Runs once for every request, before Spring Security decides whether the request is allowed.
 *
 * <p>If there is an {@code Authorization: Bearer <token>} header with a valid token, it puts the
 * user into the {@link SecurityContextHolder} - from then on Spring Security treats the request as
 * logged in. If the token is missing or invalid it does nothing; the authorization rules in
 * {@link SecurityConfig} will then reject protected URLs with 401.
 *
 * <p>Not annotated with {@code @Component} on purpose: Spring Boot would otherwise also register it
 * as a normal servlet filter, and it would run outside the security chain too.
 */
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    /** Request attribute that tells the entry point why authentication failed. */
    public static final String AUTH_ERROR_ATTRIBUTE = "auth.error";

    private static final Logger log = LoggerFactory.getLogger(JwtAuthenticationFilter.class);
    private static final String BEARER_PREFIX = "Bearer ";

    private final JwtService jwtService;
    private final UserDetailsService userDetailsService;

    public JwtAuthenticationFilter(JwtService jwtService, UserDetailsService userDetailsService) {
        this.jwtService = jwtService;
        this.userDetailsService = userDetailsService;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String header = request.getHeader(HttpHeaders.AUTHORIZATION);

        if (header != null && header.startsWith(BEARER_PREFIX)) {
            String token = header.substring(BEARER_PREFIX.length()).trim();
            try {
                String username = jwtService.extractUsername(token);
                // Load the user so that deleted users or changed roles take effect immediately.
                UserDetails user = userDetailsService.loadUserByUsername(username);
                var authentication = UsernamePasswordAuthenticationToken.authenticated(
                        user, null, user.getAuthorities());
                authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                SecurityContextHolder.getContext().setAuthentication(authentication);
            } catch (JwtException | IllegalArgumentException | UsernameNotFoundException e) {
                log.debug("Rejected token on {}: {}", request.getRequestURI(), e.getMessage());
                request.setAttribute(AUTH_ERROR_ATTRIBUTE, "Invalid or expired token");
            }
        }

        chain.doFilter(request, response); // always continue - authorization happens later
    }
}
