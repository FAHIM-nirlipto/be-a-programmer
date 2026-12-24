---
id: spring-security
title: "Spring Security: Authentication for the Library API"
module: spring-security
order: 1
difficulty: intermediate
minutes: 45
language: java
prerequisites: [spring-hibernate]
objectives:
  - Explain the security filter chain and where authentication happens in a request.
  - Configure a SecurityFilterChain bean with the Spring Security 6 lambda DSL.
  - Store passwords with a PasswordEncoder (BCrypt) and load users from the database with UserDetailsService.
  - Tell 401 Unauthorized from 403 Forbidden.
challenges: [spring-security-ch-401-vs-403]
quiz:
  - type: choice
    question: Where does Spring Security check requests?
    options:
      - "Inside every controller method, through generated code"
      - "In a chain of servlet filters that runs before the DispatcherServlet"
      - "In the database"
      - "Only in the browser"
    answer: 1
    explanation: Security filters run before any controller. A rejected request never reaches your code.
  - type: choice
    question: Why store BCrypt hashes instead of encrypted passwords?
    options:
      - "Hashes are shorter"
      - "A slow, salted one-way hash cannot be turned back into the password, even by someone who steals the database and the server's keys"
      - "BCrypt is required by HTTP"
      - "Encrypted passwords cannot be compared"
    answer: 1
    explanation: Passwords should be verified, never recovered. BCrypt adds a random salt and is deliberately slow to make guessing expensive.
  - type: choice
    question: A request carries valid credentials for a user who lacks the required role. Which status is correct?
    options: ["401 Unauthorized", "403 Forbidden", "404 Not Found", "500 Internal Server Error"]
    answer: 1
    explanation: The server knows who the user is (authenticated) but refuses the action (not authorized) - 403.
  - type: output
    question: "What does this plain-Java code print?"
    code: |
      String salt1 = "q7Zp", salt2 = "m3Xa";
      String password = "secret123";
      System.out.println((salt1 + password).equals(salt2 + password));
    answer: "false"
    explanation: Different salts make equal passwords produce different hashes, so one cracked hash does not reveal everyone who used the same password.
  - type: output
    question: "A plain-Java model of first match wins. What does it print?"
    code: |
      List<String> rules = List.of("/api:ADMIN", "/api/books:authenticated");
      String path = "/api/books/1";
      for (String rule : rules) {
          String[] parts = rule.split(":");
          if (path.startsWith(parts[0])) {
              System.out.println("needs " + parts[1]);
              break;
          }
      }
    answer: "needs ADMIN"
    explanation: Both rules match the path, but the first one decides. The more specific rule should have been listed first.
  - type: choice
    question: "Why is it acceptable to disable CSRF protection for a stateless API that reads a Bearer token from the Authorization header?"
    options:
      - "CSRF only affects GET requests"
      - "Stateless APIs cannot be attacked"
      - "HTTPS already replaces CSRF protection"
      - "A browser does not attach that header by itself, so another website cannot make an authenticated request on the user's behalf"
    answer: 3
    explanation: CSRF abuses credentials that the browser sends automatically, such as cookies. HTTP Basic credentials cached by a browser are also sent automatically, so browser-facing Basic needs care.
exercise:
  prompt: >
    The user store keeps salted SHA-256 hashes in the form salt:hexhash (a simplified stand-in for what BCrypt
    stores). The starter's matches() compares the raw password with the stored string, so nobody can log in. Fix
    matches(): take the salt from the stored value, hash the raw password with it, and compare with
    MessageDigest.isEqual.
  language: java
  starter: |
    import java.nio.charset.StandardCharsets;
    import java.security.MessageDigest;
    import java.util.HexFormat;
    import java.util.LinkedHashMap;
    import java.util.Map;

    public class Main {
        static String hash(String salt, String raw) throws Exception {
            MessageDigest sha = MessageDigest.getInstance("SHA-256");
            byte[] digest = sha.digest((salt + raw).getBytes(StandardCharsets.UTF_8));
            return salt + ":" + HexFormat.of().formatHex(digest);
        }

        static boolean matches(String raw, String stored) throws Exception {
            // TODO: re-hash raw with the stored salt and compare in constant time
            return stored.equals(raw);
        }

        public static void main(String[] args) throws Exception {
            Map<String, String> users = new LinkedHashMap<>();
            users.put("karim", hash("q7Zp", "secret123"));
            users.put("nusrat", hash("m3Xa", "secret123"));
            System.out.println("karim stored as " + users.get("karim").substring(0, 17) + "...");
            System.out.println("same password, same hash? " + users.get("karim").equals(users.get("nusrat")));
            String[][] attempts = {{"karim", "secret123"}, {"karim", "Secret123"}, {"nusrat", "secret123"}, {"ghost", "secret123"}};
            for (String[] a : attempts) {
                String stored = users.get(a[0]);
                boolean ok = stored != null && matches(a[1], stored);
                System.out.println(a[0] + " -> " + (ok ? "authenticated" : "401 Unauthorized"));
            }
        }
    }
  expectedOutput: |
    karim stored as q7Zp:7c8154c0dea0...
    same password, same hash? false
    karim -> authenticated
    karim -> 401 Unauthorized
    nusrat -> authenticated
    ghost -> 401 Unauthorized
  hint: "String salt = stored.substring(0, stored.indexOf(':')); then compare hash(salt, raw).getBytes(...) with stored.getBytes(...) using MessageDigest.isEqual."
  solution: |
    import java.nio.charset.StandardCharsets;
    import java.security.MessageDigest;
    import java.util.HexFormat;
    import java.util.LinkedHashMap;
    import java.util.Map;

    public class Main {
        static String hash(String salt, String raw) throws Exception {
            MessageDigest sha = MessageDigest.getInstance("SHA-256");
            byte[] digest = sha.digest((salt + raw).getBytes(StandardCharsets.UTF_8));
            return salt + ":" + HexFormat.of().formatHex(digest);
        }

        static boolean matches(String raw, String stored) throws Exception {
            String salt = stored.substring(0, stored.indexOf(':'));
            byte[] expected = hash(salt, raw).getBytes(StandardCharsets.UTF_8);
            return MessageDigest.isEqual(expected, stored.getBytes(StandardCharsets.UTF_8));
        }

        public static void main(String[] args) throws Exception {
            Map<String, String> users = new LinkedHashMap<>();
            users.put("karim", hash("q7Zp", "secret123"));
            users.put("nusrat", hash("m3Xa", "secret123"));
            System.out.println("karim stored as " + users.get("karim").substring(0, 17) + "...");
            System.out.println("same password, same hash? " + users.get("karim").equals(users.get("nusrat")));
            String[][] attempts = {{"karim", "secret123"}, {"karim", "Secret123"}, {"nusrat", "secret123"}, {"ghost", "secret123"}};
            for (String[] a : attempts) {
                String stored = users.get(a[0]);
                boolean ok = stored != null && matches(a[1], stored);
                System.out.println(a[0] + " -> " + (ok ? "authenticated" : "401 Unauthorized"));
            }
        }
    }
---

## Why it matters

Right now anyone who can reach the Library API can delete every book. Real APIs must answer two questions for
every request: **who is calling?** (authentication) and **may they do this?** (authorization). Spring Security is
the standard answer in the Spring world. It is powerful but famous for feeling magical - and confusing errors like
"why is everything 401?" or "why is my POST 403?" are common. This lesson builds the mental model first, then the
configuration.

## The simple explanation

Spring Security is a **chain of servlet filters** that runs **before** the `DispatcherServlet`. Each filter has
one job: read credentials from a header, check a token, handle logout, turn security exceptions into responses,
and finally decide whether the request may continue.

* **Authentication** - proving identity. Username and password (HTTP Basic, a login form) or a token (JWT, next
  module). The result is an `Authentication` object stored in the `SecurityContext` for this request.
* **Authorization** - checking permissions of that identity: "authenticated users may read books, admins may
  change them".
* A **`UserDetailsService`** loads a user by username (from your database).
* A **`PasswordEncoder`** checks a raw password against the stored hash. Use BCrypt: it adds a random **salt** to
  every hash and is deliberately slow, so stolen hashes are expensive to guess.

Status codes: **401** = not authenticated ("who are you?"), **403** = authenticated but not allowed ("I know you,
and no").

As soon as `spring-boot-starter-security` is on the classpath, **everything** is locked down with a generated
password printed in the log. You then replace that default with your own `SecurityFilterChain` bean.

## Real-world analogy

An office building has a **reception desk** at the entrance (the filter chain). The guard checks your ID card
(authentication). Without a valid card you do not get past the desk - 401. With a valid card, your card's access
level decides which floors open (authorization). An intern whose card works at the door but not on the server
room floor gets a red light - 403. The guard never asks the people upstairs (controllers) to check cards; they can
trust that whoever reaches them has passed the desk.

## Visual explanation

```text
 request ──> [ SecurityFilterChain ]──────────────────────────────────────────> DispatcherServlet ─> controller
              │ 1 BasicAuthenticationFilter: read "Authorization: Basic ..."   │
              │     -> UserDetailsService.loadUserByUsername("karim")          │
              │     -> PasswordEncoder.matches(raw, hash)                      │
              │     -> SecurityContext = Authentication(karim, [ROLE_USER])    │
              │ 2 ExceptionTranslationFilter: turns failures into 401 / 403    │
              │ 3 AuthorizationFilter: GET /api/books -> authenticated? yes    │
              └────────────────────────────────────────────────────────────────┘
   no / bad credentials  ──> 401 Unauthorized
   good credentials, missing permission ──> 403 Forbidden
```

## Code example

Add `spring-boot-starter-security` to `pom.xml`. Users live in an `app_user` table:

```java norun
// src/main/java/com/example/library/security/AppUser.java
package com.example.library.security;

import jakarta.persistence.*;

@Entity
@Table(name = "app_user")
public class AppUser {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 60)
    private String username;

    @Column(name = "password_hash", nullable = false)
    private String passwordHash;

    @Column(nullable = false, length = 20)
    private String role;               // "USER" or "ADMIN"

    protected AppUser() {}

    public AppUser(String username, String passwordHash, String role) {
        this.username = username;
        this.passwordHash = passwordHash;
        this.role = role;
    }

    public String getUsername() { return username; }
    public String getPasswordHash() { return passwordHash; }
    public String getRole() { return role; }
}
```

```java norun
// src/main/java/com/example/library/security/SecurityConfig.java
package com.example.library.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class SecurityConfig {

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(AbstractHttpConfigurer::disable)            // stateless JSON API, no browser session cookies
            .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/actuator/health").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/books/**", "/api/authors/**").authenticated()
                .requestMatchers("/api/books/**", "/api/authors/**").hasRole("ADMIN")
                .anyRequest().authenticated())
            .httpBasic(Customizer.withDefaults());
        return http.build();
    }

    @Bean
    PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    UserDetailsService userDetailsService(AppUserRepository users) {
        return username -> users.findByUsername(username)
                .map(u -> User.withUsername(u.getUsername())
                        .password(u.getPasswordHash())
                        .roles(u.getRole())                    // adds the ROLE_ prefix: ROLE_ADMIN
                        .build())
                .orElseThrow(() -> new UsernameNotFoundException("Unknown user " + username));
    }
}
```

```java norun
// src/main/java/com/example/library/security/AppUserRepository.java
package com.example.library.security;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AppUserRepository extends JpaRepository<AppUser, Long> {
    Optional<AppUser> findByUsername(String username);
}
```

Seed two development users (never commit real passwords):

```java norun
@Bean
@Profile("dev")
CommandLineRunner seedUsers(AppUserRepository users, PasswordEncoder encoder) {
    return args -> {
        users.save(new AppUser("nusrat", encoder.encode("admin12345"), "ADMIN"));
        users.save(new AppUser("karim", encoder.encode("member12345"), "USER"));
    };
}
```

```bash
curl -i localhost:8080/api/books                                  # 401
curl -i -u karim:member12345 localhost:8080/api/books             # 200
curl -i -u karim:member12345 -X DELETE localhost:8080/api/books/1 # 403
curl -i -u nusrat:admin12345 -X DELETE localhost:8080/api/books/1 # 204
```

## Step-by-step walkthrough

1. The `SecurityFilterChain` bean replaces Boot's default "lock everything with a generated password" setup.
2. `csrf(AbstractHttpConfigurer::disable)`: CSRF protection defends **cookie-based browser sessions**. A stateless
   API whose clients send credentials in a header on every request does not use such sessions. Keep CSRF on for
   server-rendered apps with login forms.
3. `SessionCreationPolicy.STATELESS` - no `JSESSIONID`; every request must authenticate itself.
4. Rules are checked **top to bottom, first match wins**. The `GET` rule must come before the general
   `hasRole("ADMIN")` rule for the same paths, otherwise members could not read books.
5. `httpBasic(...)` reads `Authorization: Basic base64(user:password)`. Fine for learning and internal tools - always
   over HTTPS. The JWT module replaces it with tokens.
6. `BCryptPasswordEncoder` produces hashes like `$2a$10$...` - algorithm, cost factor, salt and hash in one string.
7. The `UserDetailsService` lambda loads the user from the database and converts the stored role `ADMIN` into the
   authority `ROLE_ADMIN` via `.roles(...)`. That prefix detail matters in the next lesson.

## Another worked example

The sentence "the first matching rule wins" is easy to read and easy to get wrong. This model evaluates the same
requests against two rule lists that contain **exactly the same rules**; the only difference is that the second has
the `ADMIN` rule and the read rule swapped.

```java
import java.util.List;

public class Main {
    record Rule(String method, String prefix, String needs) {
        boolean matches(String m, String path) {
            return (method.equals("*") || method.equals(m)) && path.startsWith(prefix);
        }
    }

    static String decide(List<Rule> rules, String role, String method, String path) {
        for (Rule rule : rules) {
            if (!rule.matches(method, path)) continue;
            if (rule.needs().equals("permitAll")) return "200";
            if (role == null) return "401";
            if (rule.needs().equals("authenticated") || rule.needs().equals(role)) return "200";
            return "403";                              // first match wins: stop here
        }
        return "403";                                  // nothing matched: denied
    }

    public static void main(String[] args) {
        Rule health = new Rule("GET", "/actuator/health", "permitAll");
        Rule read = new Rule("GET", "/api/books", "authenticated");
        Rule write = new Rule("*", "/api/books", "ADMIN");
        Rule rest = new Rule("*", "/", "authenticated");

        List<Rule> good = List.of(health, read, write, rest);
        List<Rule> swapped = List.of(health, write, read, rest);

        String[][] requests = {{null, "GET", "/actuator/health"}, {null, "GET", "/api/books"},
                {"USER", "GET", "/api/books"}, {"USER", "POST", "/api/books"}, {"ADMIN", "POST", "/api/books"}};
        for (String[] r : requests) {
            System.out.println(r[1] + " " + r[2] + " role=" + r[0] + " good=" + decide(good, r[0], r[1], r[2])
                    + " swapped=" + decide(swapped, r[0], r[1], r[2]));
        }
    }
}
```

What is new here:

* Rules are tried from the top and the search **stops at the first match**, whether it allows or rejects.
* With the swapped list an ordinary member gets `403` for `GET /api/books`: the broad `ADMIN` rule matched first and
  the read rule below it is never reached. No error, no warning.
* Anonymous callers get `401` wherever a login is needed, and `permitAll` lets them through.
* The five lines show `good=200 swapped=200`, `good=401 swapped=401`, `good=200 swapped=403`,
  `good=403 swapped=403` and `good=200 swapped=200`.
* The general habit: **specific rules first, broad rules last**.

## Common mistakes

* **Storing plain-text or MD5/SHA-1 passwords.** Use `PasswordEncoder`; never compare passwords with `equals`.
* **Rule order.** Putting `.anyRequest().authenticated()` first, or a broad rule above a specific one, silently
  changes who can do what. Spring Security 6 even refuses some orderings (`anyRequest()` must be last).
* **Disabling CSRF in a session-based web app** because a tutorial for APIs did so.
* **Returning 403 for missing credentials.** If neither `httpBasic()` nor `formLogin()` is configured, Spring
  Security falls back to an entry point that answers 403. Configure an `AuthenticationEntryPoint` returning 401
  (you will do this for JWT).
* **Old API names.** `WebSecurityConfigurerAdapter`, `antMatchers` and `authorizeRequests` were removed in Spring
  Security 6. Use the `SecurityFilterChain` bean, `requestMatchers` and `authorizeHttpRequests`.

## Try it yourself

Three short drills on the worked example.

1. **An admin delete.** Add the request `ADMIN`, `DELETE`, `/api/books/1`. *Expected:* `good=200 swapped=200`.
2. **No catch-all.** Add a `USER` request for `GET /api/loans`, then remove `rest` from the `good` list. *Expected:*
   `good=200` with `rest`, `good=403` without it - a request that matches no rule is denied.
3. **Health at the bottom.** Restore `rest`, then move `health` to the end of the `good` list. *Expected:* the
   anonymous health request now shows `good=401`.

Before you change a rule in a real project, write the requests you expect to change and test exactly those.

## Mini assignment

Add security to your Library project with the configuration above. Write down, **before** running each command,
the status code you expect for: anonymous `GET /api/books`, member `POST /api/books`, admin `POST /api/books`,
member with a wrong password `GET /api/books`, and anyone `GET /actuator/health`. Then run the commands and explain
any surprise. Finally, look at a BCrypt hash in the database and label its parts.

## Summary

* Spring Security is a filter chain in front of your controllers: authenticate first, then authorize.
* Configure it with a `SecurityFilterChain` bean and the lambda DSL; rules match top-down, first match wins.
* Load users through `UserDetailsService` and verify passwords with a `PasswordEncoder` such as BCrypt.
* 401 = not authenticated; 403 = authenticated but not allowed.
* Next: roles, authorities, method security and the `ROLE_` prefix trap.
