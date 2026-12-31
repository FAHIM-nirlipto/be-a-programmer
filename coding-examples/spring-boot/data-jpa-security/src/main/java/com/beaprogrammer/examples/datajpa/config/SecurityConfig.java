package com.beaprogrammer.examples.datajpa.config;

import jakarta.servlet.DispatcherType;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class SecurityConfig {

    @Bean
    SecurityFilterChain api(HttpSecurity http) throws Exception {
        return http
                // Rules are checked from top to bottom; the first match wins.
                .authorizeHttpRequests(rules -> rules
                        // Lets Spring's own error page answer, so a 500 is not turned into a 401.
                        .dispatcherTypeMatchers(DispatcherType.ERROR).permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/courses/**").permitAll()
                        .requestMatchers("/api/courses/**").hasRole("ADMIN")
                        // Closed by default: a new URL stays blocked until someone adds a rule for it.
                        .anyRequest().denyAll())
                .httpBasic(Customizer.withDefaults())
                // No session: every request must carry its own credentials.
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                // CSRF protection is off because this demo API is called by curl and tests, not by a
                // browser. Browsers resend Basic credentials and cookies on their own, so keep CSRF
                // protection ON for an app that people log in to with a browser.
                .csrf(csrf -> csrf.disable())
                .build();
    }

    /**
     * DEMO USERS ONLY. These passwords are public, so never copy them to a real application.
     * Real users live in a database (see AppUser in the student-management project).
     */
    @Bean
    UserDetailsService demoUsers(PasswordEncoder encoder) {
        return new InMemoryUserDetailsManager(
                User.withUsername("demo-user").password(encoder.encode("demo-user-password")).roles("USER").build(),
                User.withUsername("demo-admin").password(encoder.encode("demo-admin-password")).roles("ADMIN").build());
    }

    @Bean
    PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}
