package com.beaprogrammer.user;

import com.beaprogrammer.common.error.ApiException;
import com.beaprogrammer.curriculum.Lang;
import com.beaprogrammer.config.AppProperties;
import com.beaprogrammer.security.JwtService;
import com.beaprogrammer.security.RateLimitGuard;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.time.Clock;
import java.util.Locale;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserRepository users;
    private final UserProfileRepository profiles;
    private final PasswordEncoder encoder;
    private final JwtService jwt;
    private final RateLimitGuard guard;
    private final AppProperties props;
    private final Clock clock;

    public AuthController(UserRepository users, UserProfileRepository profiles, PasswordEncoder encoder,
                          JwtService jwt, RateLimitGuard guard, AppProperties props, Clock clock) {
        this.users = users;
        this.profiles = profiles;
        this.encoder = encoder;
        this.jwt = jwt;
        this.guard = guard;
        this.props = props;
        this.clock = clock;
    }

    public record RegisterRequest(
            @NotBlank @Size(min = 3, max = 30) @Pattern(regexp = "^[A-Za-z0-9_.-]+$",
                    message = "may contain letters, digits, dot, dash and underscore") String username,
            @NotBlank @Email @Size(max = 254) String email,
            @NotBlank @Size(min = 8, max = 100, message = "must be at least 8 characters") String password,
            @Size(max = 60) String displayName) {
    }

    public record LoginRequest(@NotBlank String username, @NotBlank String password) {
    }

    public record TokenResponse(String accessToken, String tokenType, long expiresIn, UserDto user) {
    }

    public record UserDto(Long id, String username, String email, String displayName, String role) {
        static UserDto of(User u) {
            return new UserDto(u.getId(), u.getUsername(), u.getEmail(), u.getDisplayName(), u.getRole());
        }
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    public TokenResponse register(@Valid @RequestBody RegisterRequest req, HttpServletRequest http) {
        guard.check("register", http.getRemoteAddr(), props.getRateLimit().getRegisterPerMinute());
        if (users.existsByUsernameIgnoreCase(req.username())) {
            throw ApiException.validation("username", Lang.pick("is already taken", "ইতিমধ্যে অন্য কেউ নিয়ে নিয়েছেন"));
        }
        if (users.existsByEmailIgnoreCase(req.email())) {
            throw ApiException.validation("email", Lang.pick("is already registered", "দিয়ে ইতিমধ্যে নিবন্ধন করা হয়েছে"));
        }
        User u = create(req.username(), req.email(), req.password(),
                req.displayName() == null || req.displayName().isBlank() ? req.username() : req.displayName().trim(),
                "LEARNER");
        return token(u);
    }

    /** Shared with the demo seeder. */
    User create(String username, String email, String password, String displayName, String role) {
        User u = new User();
        u.setUsername(username.trim());
        u.setEmail(email.trim().toLowerCase(Locale.ROOT));
        u.setPasswordHash(encoder.encode(password));
        u.setDisplayName(displayName);
        u.setRole(role);
        u.setCreatedAt(clock.instant());
        u = users.save(u);
        UserProfile p = new UserProfile();
        p.setUserId(u.getId());
        p.setUpdatedAt(clock.instant());
        profiles.save(p);
        return u;
    }

    @PostMapping("/login")
    @Transactional
    public TokenResponse login(@Valid @RequestBody LoginRequest req, HttpServletRequest http) {
        guard.check("login", http.getRemoteAddr(), props.getRateLimit().getLoginPerMinute());
        String id = req.username().trim();
        User u = (id.contains("@") ? users.findByEmailIgnoreCase(id) : users.findByUsernameIgnoreCase(id))
                .filter(x -> encoder.matches(req.password(), x.getPasswordHash()))
                .orElseThrow(() -> ApiException.unauthorized(Lang.pick("Wrong username or password.", "ইউজারনেম অথবা পাসওয়ার্ড ভুল।")));
        u.setLastActiveAt(clock.instant());
        return token(u);
    }

    private TokenResponse token(User u) {
        return new TokenResponse(jwt.issue(u.getId(), u.getUsername(), u.getRole()), "Bearer", jwt.ttlSeconds(),
                UserDto.of(u));
    }
}
