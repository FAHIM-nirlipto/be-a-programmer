package com.beaprogrammer.studentmanagement.service;

import com.beaprogrammer.studentmanagement.dto.AuthDtos.LoginRequest;
import com.beaprogrammer.studentmanagement.dto.AuthDtos.RegisterRequest;
import com.beaprogrammer.studentmanagement.dto.AuthDtos.TokenResponse;
import com.beaprogrammer.studentmanagement.dto.AuthDtos.UserResponse;
import com.beaprogrammer.studentmanagement.entity.AppUser;
import com.beaprogrammer.studentmanagement.entity.Role;
import com.beaprogrammer.studentmanagement.exception.ConflictException;
import com.beaprogrammer.studentmanagement.repository.AppUserRepository;
import com.beaprogrammer.studentmanagement.security.JwtService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthService.class);

    private final AppUserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    public AuthService(AppUserRepository userRepository, PasswordEncoder passwordEncoder,
                       AuthenticationManager authenticationManager, JwtService jwtService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
    }

    /** Self-registration always creates a normal USER. Admins are created by seeding (or by another admin). */
    @Transactional
    public UserResponse register(RegisterRequest request) {
        String username = request.username().trim();
        if (userRepository.existsByUsername(username)) {
            throw new ConflictException("Username " + username + " is already taken");
        }
        AppUser user = userRepository.save(
                new AppUser(username, passwordEncoder.encode(request.password()), Role.USER));
        log.info("Registered user id={} username={}", user.getId(), user.getUsername());
        return new UserResponse(user.getId(), user.getUsername());
    }

    /**
     * Checks the password via Spring Security's {@link AuthenticationManager} (which loads the user and
     * compares BCrypt hashes for us) and returns a signed JWT. A wrong password throws
     * {@code BadCredentialsException}, which the global handler turns into a 401.
     */
    public TokenResponse login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                UsernamePasswordAuthenticationToken.unauthenticated(request.username(), request.password()));
        UserDetails user = (UserDetails) authentication.getPrincipal();
        log.info("User {} logged in", user.getUsername());
        return TokenResponse.bearer(jwtService.generateToken(user), jwtService.getExpirationSeconds());
    }
}
