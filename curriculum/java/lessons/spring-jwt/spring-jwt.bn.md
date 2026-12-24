---
title: "Spring Security ও jjwt দিয়ে JWT Authentication"
objectives:
  - একটি JWT এর তিনটি অংশ এবং signature কী রক্ষা করে আর কী করে না তা ব্যাখ্যা করা।
  - jjwt 0.12 দিয়ে POST /api/auth/login এ access token ইস্যু করা।
  - OncePerRequestFilter এ token যাচাই করে SecurityContext ভরা।
  - এমন stateless SecurityFilterChain কনফিগার করা যা অনুপস্থিত বা অবৈধ token এ 401 দেয়।
quiz:
  - question: একটি HS256 JWT এর signature কী নিশ্চিত করে?
    options:
      - "কেউ payload পড়তে পারবে না"
      - "header ও payload এমন কেউ তৈরি করেছে যে secret key জানে, এবং সেগুলো বদলানো হয়নি"
      - "token কখনো চুরি হতে পারে না"
      - "ব্যবহারকারীর password সঠিক"
    explanation: sign করলে integrity ও authenticity পাওয়া যায়, confidentiality নয়। payload শুধু Base64URL-encoded।
  - question: access token কেন স্বল্পায়ু হওয়া উচিত (কয়েক সপ্তাহ নয়, কয়েক মিনিট)?
    options:
      - "স্বল্পায়ু token আকারে ছোট"
      - "stateless JWT সহজে বাতিল করা যায় না, তাই দ্রুত মেয়াদ শেষ হলে চুরি যাওয়া token কতক্ষণ কাজ করবে তা সীমিত থাকে"
      - "ব্রাউজার লম্বা token মুছে ফেলে"
      - "jjwt দীর্ঘ মেয়াদ প্রত্যাখ্যান করে"
    explanation: সার্ভার token খুঁজে দেখে না, তাই মেয়াদই মূল প্রতিরক্ষা। দীর্ঘ session সামলায় refresh token।
  - question: একটি রিকোয়েস্টের Authorization header এ মেয়াদোত্তীর্ণ token। JWT filter এর কী করা উচিত?
    options:
      - "এমন exception ছোড়া যা 500 হয়ে যায়"
      - "SecurityContext খালি রেখে এগিয়ে যাওয়া, যাতে authorization rule 401 দেয়"
      - "signature বৈধ হলে গ্রহণ করা"
      - "403 দেওয়া"
    explanation: অবৈধ token কোনো পরিচয় প্রমাণ করে না, তাই রিকোয়েস্টটি anonymous এবং সুরক্ষিত endpoint entry point এর মাধ্যমে 401 দেয়।
  - question: "এটি কী প্রিন্ট করে?"
    explanation: JWT হলো header.payload.signature; payload হলো মাঝের অংশ।
  - question: "এই কোডের কোথাও কোনো key ব্যবহার করা হয়নি। এটি কী প্রিন্ট করে?"
    explanation: payload শুধু Base64URL-encoded, তাই secret ছাড়াই যে কেউ decode করতে পারে। key লাগে signature যাচাই করতে, claim পড়তে নয়।
  - question: একজন সদস্য USER role সহ একটি বৈধ, মেয়াদ না-ফুরানো token নিয়ে DELETE /api/books/1 পাঠাল, যেখানে ADMIN লাগে। API-র কী উত্তর দেওয়া উচিত?
    options:
      - "401, কারণ token টি admin token নয়"
      - "403, কারণ কলকারী পরিচিত কিন্তু এই কাজের অনুমতি নেই"
      - "404, endpoint টি লুকাতে"
      - "200, কারণ signature বৈধ"
    explanation: 401 মানে "আপনি কে জানি না" (token নেই, মেয়াদোত্তীর্ণ বা জাল)। এখানে পরিচয় প্রমাণিত, শুধু permission নেই, যা 403।
exercise:
  prompt: >
    JWT payload শুধু encode করা থাকে, encrypt করা নয়। দেওয়া token এর header ও payload Base64 URL decoder দিয়ে decode করে
    প্রিন্ট করুন, তারপর exp claim পড়ে নির্দিষ্ট সময় now = 1795001000 (epoch থেকে সেকেন্ড) এ token টি মেয়াদোত্তীর্ণ কিনা
    প্রিন্ট করুন।
  hint: "new String(Base64.getUrlDecoder().decode(parts[1]), StandardCharsets.UTF_8)। exp এর জন্য Pattern.compile(\"\\\"exp\\\":(\\\\d+)\") ও Long.parseLong(m.group(1)) ব্যবহার করুন; মেয়াদ শেষ মানে exp <= now।"
---

## কেন এটা গুরুত্বপূর্ণ

HTTP Basic প্রতিটি রিকোয়েস্টে password পাঠায় এবং single-page অ্যাপ বা mobile ক্লায়েন্টের সাথে ভালো মানায় না। বেশিরভাগ
আধুনিক API বরং login এর পর একটি **token** দেয়: ক্লায়েন্ট প্রতিটি রিকোয়েস্টে token টি পাঠায়, আর সার্ভার session ছাড়াই
সেটি যাচাই করে। সবচেয়ে প্রচলিত format হলো **JSON Web Token (JWT)**। JWT authentication ঠিকভাবে implement করা - এবং এর
সীমাবদ্ধতা জানা - junior backend developer এর একটি সাধারণ কাজ এবং ইন্টারভিউয়ের প্রিয় বিষয় ("একটি JWT কীভাবে revoke
করবেন?")।

## সহজ ব্যাখ্যা

JWT হলো ডট দিয়ে আলাদা করা তিনটি Base64URL-encoded অংশ:

```text
eyJhbGciOiJIUzI1NiJ9 . eyJzdWIiOiJrYXJpbUBsaWIub3JnIiwiZXhwIjoxNzk1MDAwOTAwfQ . 3q2-7w...
       header                           payload (claims)                         signature
```

* **Header** - কোন algorithm দিয়ে sign করা হয়েছে, যেমন `{"alg":"HS256"}`।
* **Payload** - **claim** গুলো: `sub` (subject, username), `exp` (মেয়াদ, 1970 থেকে সেকেন্ড), `iat` (কখন ইস্যু), আর আপনার
  নিজের যেমন `roles`।
* **Signature** - `HMAC-SHA256(secret, header + "." + payload)`। কেউ payload এর একটি অক্ষরও বদলালে signature আর মেলে না।

পুরো প্রবাহ:

1. ক্লায়েন্ট একবার `POST /api/auth/login` এ username ও password পাঠায়।
2. সার্ভার যাচাই করে, ধরা যাক 15 মিনিট মেয়াদের একটি signed **access token** ফেরত দেয়।
3. ক্লায়েন্ট প্রতিটি রিকোয়েস্টে `Authorization: Bearer <token>` পাঠায়।
4. একটি filter signature ও মেয়াদ যাচাই করে, আর বৈধ হলে Spring Security কে জানায় ব্যবহারকারী কে।

গুরুত্বপূর্ণ: payload **যে কেউ পড়তে পারে** (এটি encoded, encrypted নয়)। এতে কখনো password বা ব্যক্তিগত গোপন তথ্য রাখবেন
না। আর সার্ভার token জমা রাখে না বলে সহজে কোনো token "log out" করতে পারে না - access token স্বল্পায়ু রাখুন।

## বাস্তব জীবনের উপমা

JWT হলো **hologram সহ কনসার্টের রিস্টব্যান্ড**। প্রবেশপথে (login) কর্মীরা একবার টিকিট ও ID যাচাই করে আপনার নাম আর "23:00
পর্যন্ত বৈধ" ছাপা একটি ব্যান্ড দেন। ভেতরে প্রতিটি স্টল ও মঞ্চ শুধু ব্যান্ড ও hologram দেখে - টিকিট কাউন্টারে ফোন করে না।
ছাপা লেখা যে কেউ পড়তে পারে; যা পারে না তা হলো hologram জাল করা। আর ব্যান্ড হারালে অন্য কেউ 23:00 পর্যন্ত ব্যবহার করতে
পারে, তাই সেটি এক সপ্তাহ বৈধ হওয়া উচিত নয়।

## ছবিতে ব্যাখ্যা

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

## কোড উদাহরণ

Dependency (jjwt একটি API ও একটি runtime implementation এ ভাগ করা):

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

`application.yml`: `library.jwt.secret: ${JWT_SECRET}` - `openssl rand -base64 32` দিয়ে একটি তৈরি করুন এবং environment
এর মাধ্যমে সরবরাহ করুন।

## ধাপে ধাপে বিশ্লেষণ

1. `Keys.hmacShaKeyFor(...)` একটি `SecretKey` বানায় এবং HS256 এর জন্য 256 bit এর ছোট key প্রত্যাখ্যান করে।
2. `Jwts.builder()...signWith(key).compact()` তৈরি করে `header.payload.signature`। jjwt 0.12 ছোট method নাম `subject`,
   `issuedAt`, `expiration` ব্যবহার করে; পুরোনো `setSubject` ধরনটি deprecated।
3. `Jwts.parser().verifyWith(key).build().parseSignedClaims(token)` signature **এবং** `exp` দুটোই যাচাই করে। কোনো সমস্যা হলে
   `JwtException` এর একটি subclass ছোড়ে (`ExpiredJwtException`, `SignatureException`, `MalformedJwtException`)।
4. `JwtAuthFilter` `OncePerRequestFilter` extend করে, তাই প্রতি রিকোয়েস্টে একবার চলে। এটি security configuration এ `new`
   দিয়ে বানানো হয় এবং `@Component` দিয়ে চিহ্নিত **নয়** - নইলে Spring Boot একে সাধারণ servlet filter হিসেবেও রেজিস্টার
   করত।
5. বৈধ token হলে এটি `ROLE_` authority সহ একটি authenticated `Authentication` `SecurityContext` এ রাখে। অবৈধ হলে context
   খালি থাকে, আর authorization rule ও `HttpStatusEntryPoint` মিলে **401** দেয়।
6. `POST /api/auth/login` আগের মতোই `AuthenticationManager`, `UserDetailsService` ও BCrypt যাচাই ব্যবহার করে - JWT বদলায়
   পরিচয় কীভাবে যাতায়াত করে, password যাচাইয়ের পদ্ধতি নয়।
7. response টির আকৃতি এই academy-র প্রজেক্টগুলোতে ব্যবহৃত আকৃতির সাথে মেলে: `{ accessToken, tokenType: "Bearer",
   expiresIn }`।

## আরেকটি উদাহরণ

filter ও authorization rule মিলে তিনটি উত্তরের একটি বেছে নেয়: 200, 401 আর 403। শেষ দুটি গুলিয়ে ফেলাই সবচেয়ে সাধারণ JWT বাগ,
তাই পুরো সিদ্ধান্তটি এখানে রান করার মতো একটি ছোট সাধারণ জাভা মডেল হিসেবে দেওয়া হলো। একটি `Map` `jwtService.parse()` এর
জায়গায় দাঁড়ায় (প্রতিটি token string থেকে সার্ভার কী জানতে পারে তা বলে) এবং ঘড়ি `NOW` এ স্থির, তাই আউটপুট সবসময় একই।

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

এখানে নতুন যা আছে:

* **Authentication ও authorization আলাদা দুটি ধাপ।** `authenticate` শুধু উত্তর দেয় "ইনি কে?"; তারপর `status` জিজ্ঞেস করে
  "ইনি কি এটা করতে পারেন?"। Spring এ প্রথম ধাপ `JwtAuthFilter`, দ্বিতীয়টি `authorizeHttpRequests`।
* **পরিচয় প্রমাণে ব্যর্থ হওয়ার প্রতিটি উপায়ই একই 401 এ শেষ হয়**: header নেই, ভুল scheme (`Basic`), মেয়াদোত্তীর্ণ token
  (`tok-old`), জাল signature (`tok-forged`) আর নিছক আবর্জনা (`abc.def`)। কোন যাচাই ব্যর্থ হয়েছে তা ক্লায়েন্টকে কখনো বলা হয়
  না - সেই খুঁটিনাটির জায়গা server log।
* **403 এর জন্য প্রমাণিত পরিচয় লাগে।** শুধু Karim এর বৈধ সদস্য token সহ `DELETE` 403 দেয়। জাল token টি `ADMIN` role দাবি
  করে, কিন্তু তার role কখনো দেখাই হয় না, কারণ signature যাচাই আগে আসে।
* **`exp <= NOW`** - যে সেকেন্ডে `exp` পৌঁছায়, সেই সেকেন্ডেই token মেয়াদোত্তীর্ণ, এক সেকেন্ড পরে নয়।
* হুবহু আউটপুট:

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

## সাধারণ ভুলগুলো

* **দুর্বল বা commit করা secret।** `"secret"` কোনো key নয়। environment থেকে 32+ random byte ব্যবহার করুন এবং নিয়মিত বদলান।
* **signature যাচাই না করা** - যেমন, payload decode করে `roles` বিশ্বাস করা। সবসময় key সহ `parseSignedClaims` ব্যবহার করুন।
* **খারাপ token এ 403 বা 500 দেওয়া।** অবৈধ authentication হলো 401। filter এ `JwtException` catch করুন।
* **বাতিল করার উপায়হীন দীর্ঘায়ু access token।** 5-15 মিনিট রাখুন, আর লম্বা session এর জন্য refresh token (সার্ভারে রাখা, তাই
  সেগুলো বাতিল করা **যায়**)।
* **claim এ ব্যক্তিগত তথ্য রাখা।** token log এ ও ব্রাউজার storage এ গিয়ে পড়ে।
* **XSS না ভেবে `localStorage` এ token রাখা।** inject হওয়া যেকোনো script সেগুলো পড়তে পারে।

## নিজে চেষ্টা করুন

সাধারণ জাভায় তিনটি ছোট অনুশীলন - Spring লাগবে না। প্রতিটি Playground এ লিখে রান করুন এবং প্রত্যাশিত ফলাফলের সাথে মেলান।

1. **token কেটে নিন।** `static String tokenFrom(String header)` লিখুন যা `"Bearer "` এর পরের অংশ রিটার্ন করে, অথবা header
   না থাকলে বা অন্য scheme হলে `null`। `"Bearer abc.def.ghi"`, `"Basic abc"` ও `null` এর ফলাফল প্রিন্ট করুন। *প্রত্যাশিত:*
   `abc.def.ghi`, `null`, `null` (তিন লাইন)।
2. **বাকি সেকেন্ড।** একটি token এর `exp = 1795000900`। এমন method লিখুন যা একটি দেওয়া `now` এ token টি আর কত সেকেন্ড বৈধ তা
   প্রিন্ট করে, অথবা `exp <= now` হলে `expired`। `now = 1795000500` ও `now = 1795000900` দিয়ে কল করুন। *প্রত্যাশিত:* `400`,
   তারপর `expired`।
3. **মেয়াদের কিনারা।** উপরের উদাহরণে এমন একটি admin token `tok-edge` যোগ করুন যার `exp` ঠিক `NOW`, এবং সেটি দিয়ে `DELETE`
   পাঠান। তারপর তার `exp` বদলে `NOW + 1` করে আবার রান করুন। *প্রত্যাশিত:* প্রথমবার `401`, দ্বিতীয়বার `200`।

কোনো status দেখে অবাক হলে আগে সেই header এর জন্য `authenticate` কী রিটার্ন করে তা প্রিন্ট করুন - রিকোয়েস্টটি anonymous কিনা
জানা গেলে status code সরাসরি বেরিয়ে আসে।

## ছোট অ্যাসাইনমেন্ট

আপনার Library প্রজেক্টে HTTP Basic এর বদলে এই JWT setup বসান। তারপর curl দিয়ে test করুন: সদস্য হিসেবে login করুন, token
সহ `GET /api/books` কল করুন (200), payload অংশের একটি অক্ষর বদলান (401), 1 মিনিটের token এর মেয়াদ ফুরানো পর্যন্ত অপেক্ষা
করুন (dev profile এ `library.jwt.ttl: 1m` সেট করুন) এবং আবার কল করুন (401), আর `DELETE /api/books/1` এ সদস্যের token ব্যবহার
করুন (403)। payload যে পড়া যায় তা প্রমাণ করতে command line এ `cut -d. -f2 | base64 -d` দিয়ে আপনার token decode করুন
(প্রয়োজনে `=` padding যোগ করুন)।

## সারসংক্ষেপ

* JWT হলো `header.payload.signature`; signature প্রমাণ করে integrity ও উৎস, গোপনীয়তা নয়।
* সাধারণ password যাচাইয়ের পর স্বল্পায়ু access token ইস্যু করুন; ক্লায়েন্ট পাঠায় `Authorization: Bearer <token>`।
* একটি `OncePerRequestFilter` jjwt দিয়ে token যাচাই করে `SecurityContext` ভরে; অবৈধ token মানে 401।
* API stateless রাখুন, secret শক্তিশালী ও Git এর বাইরে, আর claim গোপন তথ্যমুক্ত।
* এরপর: Bean Validation দিয়ে আসা ডেটা যাচাই।
