---
id: spring-jwt
title: "JWT Authentication with Spring Security and jjwt"
module: spring-jwt
order: 1
difficulty: advanced
minutes: 50
language: java
prerequisites: [spring-security-authorization]
objectives:
  - Explain the three parts of a JWT and what the signature does and does not protect.
  - Issue access tokens at POST /api/auth/login with jjwt 0.12.
  - Validate tokens in a OncePerRequestFilter and populate the SecurityContext.
  - Configure a stateless SecurityFilterChain that answers 401 for missing or invalid tokens.
challenges: [spring-jwt-ch-hmac-token]
quiz:
  - type: choice
    question: What does the signature of an HS256 JWT guarantee?
    options:
      - "Nobody can read the payload"
      - "The header and payload were created by someone who knows the secret key and have not been changed"
      - "The token can never be stolen"
      - "The user's password is correct"
    answer: 1
    explanation: Signing gives integrity and authenticity, not confidentiality. The payload is only Base64URL-encoded.
  - type: choice
    question: Why should access tokens be short-lived (minutes, not weeks)?
    options:
      - "Short tokens are smaller"
      - "A stateless JWT cannot easily be revoked, so a short expiry limits how long a stolen token works"
      - "Browsers delete long tokens"
      - "jjwt rejects long expiry times"
    answer: 1
    explanation: The server does not look tokens up, so expiry is the main defence. Refresh tokens handle long sessions.
  - type: choice
    question: A request has an Authorization header with an expired token. What should the JWT filter do?
    options:
      - "Throw an exception that becomes a 500"
      - "Leave the SecurityContext empty and continue, so the authorization rules answer 401"
      - "Accept it if the signature is valid"
      - "Answer 403"
    answer: 1
    explanation: An invalid token proves no identity, so the request is anonymous and protected endpoints return 401 via the entry point.
  - type: output
    question: "What does this print?"
    code: |
      String token = "aaa.bbb.ccc";
      String[] parts = token.split("\\.");
      System.out.println(parts.length + " " + parts[1]);
    answer: "3 bbb"
    explanation: A JWT is header.payload.signature; the payload is the middle part.
  - type: output
    question: "No key is used anywhere in this code. What does it print?"
    code: |
      String payload = "eyJzdWIiOiJrYXJpbSJ9";
      byte[] bytes = java.util.Base64.getUrlDecoder().decode(payload);
      System.out.println(new String(bytes, java.nio.charset.StandardCharsets.UTF_8));
    answer: "{\"sub\":\"karim\"}"
    explanation: The payload is only Base64URL-encoded, so anyone can decode it without the secret. The key is needed to check the signature, not to read the claims.
  - type: choice
    question: A member sends a valid, unexpired token with the role USER on DELETE /api/books/1, which needs ADMIN. What should the API answer?
    options:
      - "401, because the token is not an admin token"
      - "403, because the caller is known but is not allowed to do this"
      - "404, to hide the endpoint"
      - "200, because the signature is valid"
    answer: 1
    explanation: 401 means "I do not know who you are" (missing, expired or forged token). Here the identity is proven and only the permission is missing, which is 403.
exercise:
  prompt: >
    A JWT payload is only encoded, not encrypted. Decode the header and the payload of the given token with the
    Base64 URL decoder, print them, then read the exp claim and print whether the token is expired at the fixed
    time now = 1795001000 (seconds since the epoch).
  language: java
  starter: |
    import java.nio.charset.StandardCharsets;
    import java.util.Base64;
    import java.util.regex.Matcher;
    import java.util.regex.Pattern;

    public class Main {
        public static void main(String[] args) {
            String token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJrYXJpbUBsaWIub3JnIiwicm9sZXMiOlsiVVNFUiJdLCJpYXQiOjE3OTUwMDAwMDAsImV4cCI6MTc5NTAwMDkwMH0.LeyDxqgwAdE7qBXXIGHHp6gKxTaAUZstYBVsAqGK-SI";
            long now = 1795001000L;
            String[] parts = token.split("\\.");
            // TODO: decode parts[0] and parts[1] with Base64.getUrlDecoder() into UTF-8 strings
            String header = parts[0];
            String payload = parts[1];
            System.out.println("header: " + header);
            System.out.println("payload: " + payload);
            // TODO: extract the number after "exp": and compare it with now
            boolean expired = false;
            System.out.println("expired: " + expired);
            System.out.println("Anyone can read the payload - never put secrets in it.");
        }
    }
  expectedOutput: |
    header: {"alg":"HS256","typ":"JWT"}
    payload: {"sub":"karim@lib.org","roles":["USER"],"iat":1795000000,"exp":1795000900}
    expired: true
    Anyone can read the payload - never put secrets in it.
  hint: "new String(Base64.getUrlDecoder().decode(parts[1]), StandardCharsets.UTF_8). For exp use Pattern.compile(\"\\\"exp\\\":(\\\\d+)\") and Long.parseLong(m.group(1)); expired means exp <= now."
  solution: |
    import java.nio.charset.StandardCharsets;
    import java.util.Base64;
    import java.util.regex.Matcher;
    import java.util.regex.Pattern;

    public class Main {
        public static void main(String[] args) {
            String token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJrYXJpbUBsaWIub3JnIiwicm9sZXMiOlsiVVNFUiJdLCJpYXQiOjE3OTUwMDAwMDAsImV4cCI6MTc5NTAwMDkwMH0.LeyDxqgwAdE7qBXXIGHHp6gKxTaAUZstYBVsAqGK-SI";
            long now = 1795001000L;
            String[] parts = token.split("\\.");
            Base64.Decoder decoder = Base64.getUrlDecoder();
            String header = new String(decoder.decode(parts[0]), StandardCharsets.UTF_8);
            String payload = new String(decoder.decode(parts[1]), StandardCharsets.UTF_8);
            System.out.println("header: " + header);
            System.out.println("payload: " + payload);
            Matcher m = Pattern.compile("\"exp\":(\\d+)").matcher(payload);
            boolean expired = m.find() && Long.parseLong(m.group(1)) <= now;
            System.out.println("expired: " + expired);
            System.out.println("Anyone can read the payload - never put secrets in it.");
        }
    }
---

## Why it matters

HTTP Basic sends the password with every request and does not fit single-page apps or mobile clients well.
Most modern APIs instead hand out a **token** after login: the client sends the token with each request, and the
server verifies it without a session. The most common format is the **JSON Web Token (JWT)**. Implementing JWT
authentication correctly - and knowing its limits - is a standard task for a junior backend developer and a
favourite interview topic ("how would you revoke a JWT?").

## The simple explanation

A JWT is three Base64URL-encoded parts separated by dots:

```text
eyJhbGciOiJIUzI1NiJ9 . eyJzdWIiOiJrYXJpbUBsaWIub3JnIiwiZXhwIjoxNzk1MDAwOTAwfQ . 3q2-7w...
       header                           payload (claims)                         signature
```

* **Header** - which algorithm signed it, e.g. `{"alg":"HS256"}`.
* **Payload** - the **claims**: `sub` (subject, the username), `exp` (expiry, seconds since 1970), `iat` (issued
  at), plus your own such as `roles`.
* **Signature** - `HMAC-SHA256(secret, header + "." + payload)`. If anyone changes one character of the payload,
  the signature no longer matches.

The flow:

1. The client sends username and password once to `POST /api/auth/login`.
2. The server checks them and returns a signed **access token** valid for, say, 15 minutes.
3. The client sends `Authorization: Bearer <token>` on every request.
4. A filter verifies signature and expiry, and if valid, tells Spring Security who the user is.

Important: the payload is **readable by anyone** (it is encoded, not encrypted). Never put passwords or personal
secrets in it. And because the server does not store tokens, it cannot easily "log out" a token - keep access
tokens short-lived.

## Real-world analogy

A JWT is a **concert wristband with a hologram**. At the entrance (login) staff check your ticket and ID once, then
give you a wristband printed with your name and "valid until 23:00". Inside, every bar and stage checks only the
wristband and its hologram - they do not call the box office. Anyone can read what is printed on it; what they
cannot do is forge the hologram. And if you lose it, someone else can use it until 23:00, which is why it should
not be valid for a week.

## Visual explanation

```text
 client                          Library API
   | POST /api/auth/login {user,pw}  |
   |-------------------------------->|  AuthenticationManager -> UserDetailsService + BCrypt
   |   200 {accessToken, expiresIn}  |  JwtService.issue(user)  (signed with secret key)
   |<--------------------------------|
   | GET /api/loans  Authorization: Bearer eyJ...
   |-------------------------------->|  JwtAuthFilter: verify signature + exp
   |                                 |    ok  -> SecurityContext = (karim, [ROLE_USER]) -> controller
   |                                 |    bad -> context stays empty -> entry point -> 401
```

## Code example

Dependencies (jjwt is split into an API and runtime implementation):

```xml
<dependency>
    <groupId>io.jsonwebtoken</groupId>
    <artifactId>jjwt-api</artifactId>
    <version>0.12.6</version>
</dependency>
<dependency>
    <groupId>io.jsonwebtoken</groupId>
    <artifactId>jjwt-impl</artifactId>
    <version>0.12.6</version>
    <scope>runtime</scope>
</dependency>
<dependency>
    <groupId>io.jsonwebtoken</groupId>
    <artifactId>jjwt-jackson</artifactId>
    <version>0.12.6</version>
    <scope>runtime</scope>
</dependency>
```

```java norun
// src/main/java/com/example/library/security/JwtService.java
package com.example.library.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import java.time.Duration;
import java.time.Instant;
import java.util.Date;
import java.util.List;
import javax.crypto.SecretKey;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class JwtService {
    private final SecretKey key;
    private final Duration ttl;

    public JwtService(@Value("${library.jwt.secret}") String base64Secret,
                      @Value("${library.jwt.ttl:15m}") Duration ttl) {
        this.key = Keys.hmacShaKeyFor(Decoders.BASE64.decode(base64Secret));  // >= 256-bit key for HS256
        this.ttl = ttl;
    }

    public String issue(String username, List<String> roles) {
        Instant now = Instant.now();
        return Jwts.builder()
                .subject(username)
                .claim("roles", roles)
                .issuedAt(Date.from(now))
                .expiration(Date.from(now.plus(ttl)))
                .signWith(key)                       // algorithm chosen from the key: HS256
                .compact();
    }

    /** Throws io.jsonwebtoken.JwtException if the signature is wrong or the token expired. */
    public Claims parse(String token) {
        return Jwts.parser()
                .verifyWith(key)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    public long ttlSeconds() {
        return ttl.toSeconds();
    }
}
```

```java norun
// src/main/java/com/example/library/security/JwtAuthFilter.java
package com.example.library.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.List;
import org.springframework.http.HttpHeaders;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

public class JwtAuthFilter extends OncePerRequestFilter {
    private final JwtService jwtService;

    public JwtAuthFilter(JwtService jwtService) {
        this.jwtService = jwtService;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String header = request.getHeader(HttpHeaders.AUTHORIZATION);
        if (header != null && header.startsWith("Bearer ")) {
            try {
                Claims claims = jwtService.parse(header.substring(7));
                List<?> roles = claims.get("roles", List.class);
                List<SimpleGrantedAuthority> authorities = roles.stream()
                        .map(r -> new SimpleGrantedAuthority("ROLE_" + r))
                        .toList();
                var authentication = UsernamePasswordAuthenticationToken.authenticated(
                        claims.getSubject(), null, authorities);
                SecurityContextHolder.getContext().setAuthentication(authentication);
            } catch (JwtException | IllegalArgumentException e) {
                SecurityContextHolder.clearContext();     // invalid token = anonymous request
            }
        }
        chain.doFilter(request, response);
    }
}
```

```java norun
// src/main/java/com/example/library/security/SecurityConfig.java (JWT version, excerpt)
@Bean
SecurityFilterChain securityFilterChain(HttpSecurity http, JwtService jwtService) throws Exception {
    http
        .csrf(AbstractHttpConfigurer::disable)
        .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .authorizeHttpRequests(auth -> auth
            .requestMatchers(HttpMethod.POST, "/api/auth/login").permitAll()
            .requestMatchers(HttpMethod.GET, "/api/books/**").authenticated()
            .requestMatchers("/api/books/**").hasRole("ADMIN")
            .anyRequest().authenticated())
        .exceptionHandling(e -> e.authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)))
        .addFilterBefore(new JwtAuthFilter(jwtService), UsernamePasswordAuthenticationFilter.class);
    return http.build();
}

@Bean
AuthenticationManager authenticationManager(AuthenticationConfiguration configuration) throws Exception {
    return configuration.getAuthenticationManager();
}
```

```java norun
// src/main/java/com/example/library/security/AuthController.java
package com.example.library.security;

import java.util.List;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    public record LoginRequest(String username, String password) {}
    public record TokenResponse(String accessToken, String tokenType, long expiresIn) {}

    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    public AuthController(AuthenticationManager authenticationManager, JwtService jwtService) {
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
    }

    @PostMapping("/login")
    public TokenResponse login(@RequestBody LoginRequest request) {
        Authentication auth = authenticationManager.authenticate(
                UsernamePasswordAuthenticationToken.unauthenticated(request.username(), request.password()));
        List<String> roles = auth.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .map(a -> a.replaceFirst("^ROLE_", ""))
                .toList();
        return new TokenResponse(jwtService.issue(auth.getName(), roles), "Bearer", jwtService.ttlSeconds());
    }
}
```

`application.yml`: `library.jwt.secret: ${JWT_SECRET}` - generate one with `openssl rand -base64 32` and supply it
through the environment.

## Step-by-step walkthrough

1. `Keys.hmacShaKeyFor(...)` builds a `SecretKey` and refuses keys shorter than 256 bits for HS256.
2. `Jwts.builder()...signWith(key).compact()` creates `header.payload.signature`. jjwt 0.12 uses the short method
   names `subject`, `issuedAt`, `expiration`; the old `setSubject` style is deprecated.
3. `Jwts.parser().verifyWith(key).build().parseSignedClaims(token)` checks the signature **and** `exp`. Any problem
   throws a subclass of `JwtException` (`ExpiredJwtException`, `SignatureException`, `MalformedJwtException`).
4. `JwtAuthFilter` extends `OncePerRequestFilter`, so it runs once per request. It is created with `new` inside the
   security configuration and **not** annotated with `@Component` - otherwise Spring Boot would also register it as
   a regular servlet filter.
5. On a valid token it puts an authenticated `Authentication` with `ROLE_` authorities into the `SecurityContext`.
   On an invalid one it leaves the context empty, and the authorization rules plus the `HttpStatusEntryPoint` produce
   **401**.
6. `POST /api/auth/login` uses the same `AuthenticationManager`, `UserDetailsService` and BCrypt check as before -
   JWT changes how identity travels, not how passwords are verified.
7. The response matches the shape used across this academy's projects: `{ accessToken, tokenType: "Bearer",
   expiresIn }`.

## Another worked example

The filter and the authorization rules together decide between three answers: 200, 401 and 403. Mixing up the last
two is the most common JWT bug, so here is the whole decision as a small plain-Java model you can run. A `Map`
stands in for `jwtService.parse()` (it tells us what the server would learn about each token string) and the clock
is frozen at `NOW`, so the output is always the same.

```java
import java.util.List;
import java.util.Map;

public class Main {
    record Token(String subject, List<String> roles, long exp, boolean signatureOk) {}

    static final long NOW = 1795000500L;
    // stands in for jwtService.parse(): what the server learns about each token string
    static final Map<String, Token> TOKENS = Map.of(
            "tok-karim", new Token("karim@lib.org", List.of("USER"), 1795000900L, true),
            "tok-rina", new Token("rina@lib.org", List.of("USER", "ADMIN"), 1795000900L, true),
            "tok-old", new Token("karim@lib.org", List.of("USER"), 1795000400L, true),
            "tok-forged", new Token("karim@lib.org", List.of("ADMIN"), 1795000900L, false));

    // the filter: an identity, or null for "anonymous"
    static Token authenticate(String header) {
        if (header == null || !header.startsWith("Bearer ")) return null;
        Token token = TOKENS.get(header.substring(7));
        if (token == null || !token.signatureOk() || token.exp() <= NOW) return null;
        return token;
    }

    // the authorization rules: reading needs a login, everything else needs ADMIN
    static int status(String method, String header) {
        Token user = authenticate(header);
        if (user == null) return 401;
        if (!method.equals("GET") && !user.roles().contains("ADMIN")) return 403;
        return 200;
    }

    public static void main(String[] args) {
        String[][] requests = {
                {"GET", null}, {"GET", "Basic a2FyaW06cHc="}, {"GET", "Bearer tok-karim"},
                {"DELETE", "Bearer tok-karim"}, {"DELETE", "Bearer tok-rina"},
                {"GET", "Bearer tok-old"}, {"DELETE", "Bearer tok-forged"}, {"GET", "Bearer abc.def"}};
        for (String[] r : requests) {
            System.out.println(status(r[0], r[1]) + "  " + r[0] + " /api/books/1  Authorization: " + r[1]);
        }
    }
}
```

What is new here:

* **Authentication and authorization are two separate steps.** `authenticate` only answers "who is this?"; `status`
  then asks "may this person do that?". In Spring the first step is `JwtAuthFilter`, the second is
  `authorizeHttpRequests`.
* **Every way of failing to prove an identity ends in the same 401**: no header, the wrong scheme (`Basic`), an
  expired token (`tok-old`), a forged signature (`tok-forged`) and plain rubbish (`abc.def`). The client is never
  told which check failed - that detail belongs in the server log.
* **403 needs a proven identity.** Only `DELETE` with Karim's valid member token gives 403. The forged token claims
  the role `ADMIN`, but its roles are never even looked at, because the signature check comes first.
* **`exp <= NOW`** - a token is already expired in the second its `exp` is reached, not one second later.
* The exact output is:

  ```text
  401  GET /api/books/1  Authorization: null
  401  GET /api/books/1  Authorization: Basic a2FyaW06cHc=
  200  GET /api/books/1  Authorization: Bearer tok-karim
  403  DELETE /api/books/1  Authorization: Bearer tok-karim
  200  DELETE /api/books/1  Authorization: Bearer tok-rina
  401  GET /api/books/1  Authorization: Bearer tok-old
  401  DELETE /api/books/1  Authorization: Bearer tok-forged
  401  GET /api/books/1  Authorization: Bearer abc.def
  ```

## Common mistakes

* **Weak or committed secrets.** `"secret"` is not a key. Use 32+ random bytes from the environment and rotate them.
* **Not verifying the signature** - for example, decoding the payload and trusting `roles`. Always use
  `parseSignedClaims` with the key.
* **Answering 403 or 500 for bad tokens.** Invalid authentication is 401. Catch `JwtException` in the filter.
* **Long-lived access tokens** with no way to revoke them. Use 5-15 minutes, plus refresh tokens (stored
  server-side so they **can** be revoked) for longer sessions.
* **Putting personal data in claims.** Tokens end up in logs and browser storage.
* **Storing tokens in `localStorage` without thinking about XSS.** Any injected script can read them.

## Try it yourself

Three short drills in plain Java - no Spring needed. Write each one in the Playground, run it, and compare with
the expected result.

1. **Cut out the token.** Write `static String tokenFrom(String header)` that returns the part after `"Bearer "`,
   or `null` when the header is missing or uses another scheme. Print the result for `"Bearer abc.def.ghi"`,
   `"Basic abc"` and `null`. *Expected:* `abc.def.ghi`, `null`, `null` (three lines).
2. **Seconds left.** A token has `exp = 1795000900`. Write a method that prints how many seconds the token is
   still valid at a given `now`, or `expired` when `exp <= now`. Call it with `now = 1795000500` and with
   `now = 1795000900`. *Expected:* `400`, then `expired`.
3. **The edge of expiry.** In the worked example above, add a token `tok-edge` for an admin whose `exp` is exactly
   `NOW` and send `DELETE` with it. Then change its `exp` to `NOW + 1` and run again. *Expected:* `401` the first
   time, `200` the second time.

If a status surprises you, print what `authenticate` returns for that header first - once you know whether the
request is anonymous, the status code follows directly.

## Mini assignment

Replace HTTP Basic in your Library project with this JWT setup. Then test with curl: log in as a member, call
`GET /api/books` with the token (200), change one character of the payload part (401), wait until a 1-minute
token expires (set `library.jwt.ttl: 1m` in the dev profile) and call again (401), and use a member token on
`DELETE /api/books/1` (403). Decode your token at the command line with `cut -d. -f2 | base64 -d` (add `=`
padding if needed) to prove the payload is readable.

## Summary

* A JWT is `header.payload.signature`; the signature proves integrity and origin, not secrecy.
* Issue short-lived access tokens after a normal password check; clients send `Authorization: Bearer <token>`.
* A `OncePerRequestFilter` verifies the token with jjwt and fills the `SecurityContext`; invalid tokens mean 401.
* Keep the API stateless, the secret strong and outside Git, and the claims free of secrets.
* Next: validating incoming data with Bean Validation.
