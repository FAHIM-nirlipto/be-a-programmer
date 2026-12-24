---
title: "Spring Security: Library API এর জন্য Authentication"
objectives:
  - security filter chain এবং একটি রিকোয়েস্টের কোথায় authentication ঘটে তা ব্যাখ্যা করা।
  - Spring Security 6 এর lambda DSL দিয়ে একটি SecurityFilterChain bean কনফিগার করা।
  - PasswordEncoder (BCrypt) দিয়ে password রাখা এবং UserDetailsService দিয়ে ডেটাবেস থেকে ব্যবহারকারী লোড করা।
  - 401 Unauthorized ও 403 Forbidden এর পার্থক্য বোঝা।
quiz:
  - question: Spring Security রিকোয়েস্ট কোথায় যাচাই করে?
    options:
      - "generated কোডের মাধ্যমে প্রতিটি controller method এর ভেতরে"
      - "DispatcherServlet এর আগে চলা servlet filter এর একটি chain এ"
      - "ডেটাবেসে"
      - "শুধু ব্রাউজারে"
    explanation: security filter যেকোনো controller এর আগে চলে। প্রত্যাখ্যাত রিকোয়েস্ট আপনার কোড পর্যন্ত পৌঁছায় না।
  - question: encrypted password এর বদলে BCrypt hash কেন রাখা হয়?
    options:
      - "hash ছোট হয়"
      - "ধীর, salted, একমুখী hash থেকে password ফেরত আনা যায় না, এমনকি যে ডেটাবেস ও সার্ভারের key চুরি করেছে সে-ও পারে না"
      - "HTTP তে BCrypt বাধ্যতামূলক"
      - "encrypted password তুলনা করা যায় না"
    explanation: password যাচাই করতে হয়, কখনো উদ্ধার করতে হয় না। BCrypt একটি random salt যোগ করে এবং ইচ্ছা করেই ধীর, যাতে অনুমান করা ব্যয়বহুল হয়।
  - question: একটি রিকোয়েস্টে বৈধ credential আছে, কিন্তু ব্যবহারকারীর প্রয়োজনীয় role নেই। কোন status সঠিক?
    options: ["401 Unauthorized", "403 Forbidden", "404 Not Found", "500 Internal Server Error"]
    explanation: সার্ভার জানে ব্যবহারকারী কে (authenticated), কিন্তু কাজটি প্রত্যাখ্যান করছে (authorized নয়) - 403।
  - question: "এই সাধারণ জাভা কোডটি কী প্রিন্ট করে?"
    explanation: আলাদা salt এর কারণে একই password আলাদা hash দেয়, তাই একটি hash ভাঙলে একই password ব্যবহার করা সবাই ফাঁস হয় না।
  - question: "\"প্রথম match জেতে\" নিয়মের একটি সাধারণ জাভা মডেল। এটি কী প্রিন্ট করে?"
    explanation: দুটি rule ই path এর সাথে মেলে, কিন্তু প্রথমটি সিদ্ধান্ত নেয়। বেশি নির্দিষ্ট rule টি আগে লেখা উচিত ছিল।
  - question: "Authorization header থেকে Bearer token পড়া একটি stateless API তে CSRF protection বন্ধ করা গ্রহণযোগ্য কেন?"
    options:
      - "CSRF শুধু GET রিকোয়েস্টে প্রভাব ফেলে"
      - "stateless API আক্রমণ করা যায় না"
      - "HTTPS আগেই CSRF protection এর জায়গা নেয়"
      - "ব্রাউজার ওই header নিজে থেকে যোগ করে না, তাই অন্য website ব্যবহারকারীর হয়ে authenticated রিকোয়েস্ট করতে পারে না"
    explanation: CSRF সেই credential কে অপব্যবহার করে যা ব্রাউজার নিজে থেকে পাঠায়, যেমন cookie। ব্রাউজারে cache হওয়া HTTP Basic credential ও নিজে থেকে যায়, তাই ব্রাউজার থেকে ব্যবহার হওয়া Basic এ সাবধানতা দরকার।
exercise:
  prompt: >
    user store টি salt:hexhash আকারে salted SHA-256 hash রাখে (BCrypt যা রাখে তার সরলীকৃত বিকল্প)। starter কোডের
    matches() কাঁচা password কে সংরক্ষিত string এর সাথে তুলনা করে, তাই কেউ login করতে পারে না। matches() ঠিক করুন:
    সংরক্ষিত মান থেকে salt নিন, সেটি দিয়ে কাঁচা password hash করুন, এবং MessageDigest.isEqual দিয়ে তুলনা করুন।
  hint: "String salt = stored.substring(0, stored.indexOf(':')); তারপর MessageDigest.isEqual দিয়ে hash(salt, raw).getBytes(...) কে stored.getBytes(...) এর সাথে তুলনা করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

এই মুহূর্তে যে কেউ Library API পর্যন্ত পৌঁছাতে পারলে সব বই মুছে ফেলতে পারে। আসল API-কে প্রতিটি রিকোয়েস্টে দুটি প্রশ্নের
উত্তর দিতে হয়: **কে কল করছে?** (authentication) এবং **সে কি এটা করতে পারবে?** (authorization)। Spring জগতে এর প্রচলিত
উত্তর Spring Security। এটি শক্তিশালী, কিন্তু "জাদুর মতো" লাগার জন্য বিখ্যাত - আর "সবকিছু 401 কেন?" বা "আমার POST 403
কেন?" ধরনের বিভ্রান্তিকর error খুব সাধারণ। এই লেসন আগে মানসিক মডেল গড়ে, তারপর configuration।

## সহজ ব্যাখ্যা

Spring Security হলো `DispatcherServlet` এর **আগে** চলা **servlet filter এর একটি chain**। প্রতিটি filter এর একটিই কাজ:
header থেকে credential পড়া, token যাচাই করা, logout সামলানো, security exception কে response বানানো, আর শেষে রিকোয়েস্টটি
এগোবে কিনা ঠিক করা।

* **Authentication** - পরিচয় প্রমাণ। username ও password (HTTP Basic, login form) অথবা একটি token (JWT, পরের মডিউল)। ফল
  হলো একটি `Authentication` object, যা এই রিকোয়েস্টের `SecurityContext` এ রাখা হয়।
* **Authorization** - সেই পরিচয়ের permission যাচাই: "authenticated ব্যবহারকারী বই পড়তে পারবে, বদলাতে পারবে admin"।
* **`UserDetailsService`** username দিয়ে ব্যবহারকারী লোড করে (আপনার ডেটাবেস থেকে)।
* **`PasswordEncoder`** কাঁচা password কে সংরক্ষিত hash এর সাথে মেলায়। BCrypt ব্যবহার করুন: এটি প্রতিটি hash এ একটি random
  **salt** যোগ করে এবং ইচ্ছা করেই ধীর, তাই চুরি যাওয়া hash থেকে অনুমান করা ব্যয়বহুল।

Status code: **401** = authenticated নয় ("আপনি কে?"), **403** = authenticated কিন্তু অনুমতি নেই ("আপনাকে চিনি, তবু না")।

classpath এ `spring-boot-starter-security` আসামাত্র **সবকিছু** তালাবদ্ধ হয়ে যায়, আর log এ একটি generated password প্রিন্ট
হয়। এরপর আপনি সেই ডিফল্টের জায়গায় নিজের `SecurityFilterChain` bean বসান।

## বাস্তব জীবনের উপমা

একটি অফিস ভবনের প্রবেশপথে একটি **রিসেপশন ডেস্ক** আছে (filter chain)। গার্ড আপনার ID কার্ড দেখেন (authentication)। বৈধ
কার্ড না থাকলে ডেস্ক পেরোতে পারবেন না - 401। বৈধ কার্ড থাকলে কার্ডের access level ঠিক করে কোন কোন তলা খুলবে
(authorization)। একজন intern এর কার্ডে মূল দরজা খোলে কিন্তু server room এর তলা খোলে না, সে লাল বাতি পায় - 403। গার্ড
কখনো উপরতলার লোকদের (controller) কার্ড দেখতে বলেন না; তারা নিশ্চিন্ত থাকতে পারেন যে যে-ই পৌঁছেছে সে ডেস্ক পেরিয়ে এসেছে।

## ছবিতে ব্যাখ্যা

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

## কোড উদাহরণ

`pom.xml` এ `spring-boot-starter-security` যোগ করুন। ব্যবহারকারীরা থাকে একটি `app_user` টেবিলে:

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

development এর জন্য দুজন ব্যবহারকারী seed করুন (আসল password কখনো commit করবেন না):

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

## ধাপে ধাপে বিশ্লেষণ

1. `SecurityFilterChain` bean টি Boot এর ডিফল্ট "generated password দিয়ে সব তালাবদ্ধ" setup এর জায়গা নেয়।
2. `csrf(AbstractHttpConfigurer::disable)`: CSRF protection রক্ষা করে **cookie-ভিত্তিক ব্রাউজার session** কে। যে stateless
   API-র ক্লায়েন্ট প্রতিটি রিকোয়েস্টে header এ credential পাঠায়, সে এমন session ব্যবহার করে না। login form সহ
   server-rendered অ্যাপে CSRF চালু রাখুন।
3. `SessionCreationPolicy.STATELESS` - কোনো `JSESSIONID` নেই; প্রতিটি রিকোয়েস্টকে নিজে authenticate করতে হয়।
4. rule গুলো যাচাই হয় **উপর থেকে নিচে, প্রথম match জেতে**। একই path এর জন্য `GET` rule টি সাধারণ `hasRole("ADMIN")` rule এর
   আগে থাকতে হবে, নইলে সদস্যরা বই পড়তে পারবে না।
5. `httpBasic(...)` পড়ে `Authorization: Basic base64(user:password)`। শেখা ও ভেতরের tool এর জন্য চলে - সবসময় HTTPS এর উপর।
   JWT মডিউল এর জায়গায় token আনে।
6. `BCryptPasswordEncoder` `$2a$10$...` ধরনের hash বানায় - algorithm, cost factor, salt ও hash একটি string এ।
7. `UserDetailsService` lambda টি ডেটাবেস থেকে ব্যবহারকারী লোড করে এবং সংরক্ষিত role `ADMIN` কে `.roles(...)` দিয়ে
   `ROLE_ADMIN` authority বানায়। prefix এর এই খুঁটিনাটি পরের লেসনে গুরুত্বপূর্ণ।

## আরেকটি উদাহরণ

"প্রথম মিলে যাওয়া rule জেতে" বাক্যটি পড়তে সহজ, ভুল করতেও সহজ। এই মডেলটি একই রিকোয়েস্টগুলো এমন দুটি rule list এর বিপরীতে
যাচাই করে যেগুলোতে **হুবহু একই rule** আছে; পার্থক্য শুধু দ্বিতীয়টিতে `ADMIN` rule ও read rule এর জায়গা অদলবদল করা।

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

এখানে নতুন যা আছে:

* rule গুলো উপর থেকে যাচাই হয় এবং **প্রথম match এই খোঁজা থেমে যায়**, সেটি অনুমতি দিক বা প্রত্যাখ্যান করুক।
* অদলবদল করা list এ একজন সাধারণ সদস্য `GET /api/books` এ `403` পায়: বিস্তৃত `ADMIN` rule আগে মিলে যায় এবং নিচের read rule
  পর্যন্ত কখনো পৌঁছায় না। কোনো error নেই, কোনো warning নেই।
* যেখানে login লাগে সেখানে anonymous কলকারী `401` পায়, আর `permitAll` তাদের ঢুকতে দেয়।
* পাঁচটি লাইনে দেখা যায় `good=200 swapped=200`, `good=401 swapped=401`, `good=200 swapped=403`,
  `good=403 swapped=403` এবং `good=200 swapped=200`।
* সাধারণ অভ্যাস: **নির্দিষ্ট rule আগে, বিস্তৃত rule পরে**।

## সাধারণ ভুলগুলো

* **plain-text বা MD5/SHA-1 password রাখা।** `PasswordEncoder` ব্যবহার করুন; password কখনো `equals` দিয়ে তুলনা করবেন না।
* **rule এর ক্রম।** `.anyRequest().authenticated()` আগে রাখলে, বা নির্দিষ্টটির উপরে বিস্তৃত rule রাখলে, কে কী পারবে তা
  নীরবে বদলে যায়। Spring Security 6 কিছু ক্রম প্রত্যাখ্যানই করে (`anyRequest()` সবার শেষে থাকতে হবে)।
* **session-ভিত্তিক web অ্যাপে CSRF বন্ধ করা**, কারণ API-র একটি tutorial তা করেছিল।
* **credential না থাকলে 403 দেওয়া।** `httpBasic()` বা `formLogin()` কোনোটিই কনফিগার করা না থাকলে Spring Security এমন entry
  point এ ফিরে যায় যা 403 দেয়। 401 দেয় এমন `AuthenticationEntryPoint` কনফিগার করুন (JWT-তে তা করবেন)।
* **পুরোনো API নাম।** `WebSecurityConfigurerAdapter`, `antMatchers` ও `authorizeRequests` Spring Security 6 এ সরিয়ে ফেলা
  হয়েছে। `SecurityFilterChain` bean, `requestMatchers` ও `authorizeHttpRequests` ব্যবহার করুন।

## নিজে চেষ্টা করুন

উপরের উদাহরণ নিয়ে তিনটি ছোট অনুশীলন।

1. **admin এর delete।** `ADMIN`, `DELETE`, `/api/books/1` রিকোয়েস্টটি যোগ করুন। *প্রত্যাশিত:* `good=200 swapped=200`।
2. **catch-all ছাড়া।** `GET /api/loans` এর একটি `USER` রিকোয়েস্ট যোগ করুন, তারপর `good` list থেকে `rest` সরান।
   *প্রত্যাশিত:* `rest` থাকলে `good=200`, না থাকলে `good=403` - কোনো rule এর সাথে না মেলা রিকোয়েস্ট প্রত্যাখ্যাত হয়।
3. **health নিচে।** `rest` ফিরিয়ে আনুন, তারপর `health` কে `good` list এর শেষে সরান। *প্রত্যাশিত:* anonymous health রিকোয়েস্টে
   এখন `good=401`।

আসল প্রজেক্টে কোনো rule বদলানোর আগে যে রিকোয়েস্টগুলোর আচরণ বদলাবে বলে আশা করছেন সেগুলো লিখে নিন, এবং ঠিক সেগুলোই test
করুন।

## ছোট অ্যাসাইনমেন্ট

উপরের configuration দিয়ে আপনার Library প্রজেক্টে security যোগ করুন। প্রতিটি command চালানোর **আগে** যে status code আশা করেন
তা লিখে ফেলুন: anonymous `GET /api/books`, সদস্যের `POST /api/books`, admin এর `POST /api/books`, ভুল password সহ সদস্যের
`GET /api/books`, এবং যে কারও `GET /actuator/health`। তারপর command গুলো চালান এবং কোনো চমক থাকলে ব্যাখ্যা করুন। শেষে
ডেটাবেসে একটি BCrypt hash দেখে তার অংশগুলোর নাম দিন।

## সারসংক্ষেপ

* Spring Security হলো আপনার controller এর সামনে একটি filter chain: আগে authenticate, তারপর authorize।
* `SecurityFilterChain` bean ও lambda DSL দিয়ে কনফিগার করুন; rule উপর থেকে নিচে মেলে, প্রথম match জেতে।
* `UserDetailsService` দিয়ে ব্যবহারকারী লোড করুন এবং BCrypt এর মতো `PasswordEncoder` দিয়ে password যাচাই করুন।
* 401 = authenticated নয়; 403 = authenticated কিন্তু অনুমতি নেই।
* এরপর: role, authority, method security এবং `ROLE_` prefix এর ফাঁদ।
