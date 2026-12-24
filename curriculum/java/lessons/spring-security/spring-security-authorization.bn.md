---
title: "Authorization: Role, Authority এবং Method Security"
objectives:
  - role ও authority-র পার্থক্য এবং ROLE_ prefix এর convention ব্যাখ্যা করা।
  - hasRole ও hasAuthority-র মধ্যে সঠিকটি বাছাই করা।
  - ownership যাচাই সহ @EnableMethodSecurity ও @PreAuthorize দিয়ে service method সুরক্ষিত করা।
  - প্রতিটি role অনুযায়ী authorization rule test করা, যাতে regression আগেভাগে ধরা পড়ে।
quiz:
  - question: "একজন ব্যবহারকারীর একটি মাত্র authority \"ROLE_ADMIN\"। কোন যাচাইটি পাস করে?"
    options:
      - "hasAuthority(\"ADMIN\")"
      - "hasRole(\"ADMIN\")"
      - "hasRole(\"ROLE_ROLE_ADMIN\")"
      - "hasAuthority(\"admin\")"
    explanation: hasRole("ADMIN") ROLE_ADMIN authority খোঁজে। hasAuthority হুবহু string তুলনা করে।
  - question: আপনার UserDetailsService new SimpleGrantedAuthority(user.getRole()) দিয়ে authority বানায়, আর role কলামে আছে ADMIN। hasRole("ADMIN") দিয়ে সুরক্ষিত endpoint এ কী হয়?
    options:
      - "200 - Spring সংরক্ষিত authority-তে নিজে থেকেই prefix যোগ করে"
      - "403 - ব্যবহারকারীর authority ADMIN, কিন্তু rule এর দরকার ROLE_ADMIN"
      - "401 - ব্যবহারকারী login করতে পারে না"
      - "500 - Spring string দুটি তুলনা করতে পারে না"
    explanation: authentication কাজ করে (তাই 401 নয়), কিন্তু string দুটি মেলে না। "ROLE_" + role, User.roles(...) অথবা hasAuthority("ADMIN") ব্যবহার করুন।
  - question: কোন expression এ একজন সদস্য শুধু নিজের loan দেখতে পারে, আর admin সবার?
    options:
      - "@PreAuthorize(\"hasRole('USER')\")"
      - "@PreAuthorize(\"hasRole('ADMIN') or #email == authentication.name\")"
      - "@PreAuthorize(\"permitAll()\")"
      - "@PreAuthorize(\"isAnonymous()\")"
    explanation: method security method argument (#email) কে বর্তমান ব্যবহারকারীর (authentication.name) সাথে তুলনা করতে পারে।
  - question: "এই সাধারণ জাভা কোডটি কী প্রিন্ট করে?"
    explanation: hasRole ধরনের যাচাই granted authority-র সাথে তুলনার আগে ROLE_ যোগ করে।
  - question: "roles(...) বনাম authorities(...) এর একটি সাধারণ জাভা মডেল। এটি কী প্রিন্ট করে?"
    explanation: roles("ADMIN") রাখে ROLE_ADMIN, যা hasRole("ADMIN") খোঁজে; authorities("ADMIN") রাখে শুধু শব্দটি।
  - question: "findById তে @PreAuthorize আছে, আর একই service এর অন্য একটি method this.findById(id) দিয়ে সেটি কল করে। যাচাইটির কী হয়?"
    options:
      - "যথারীতি চলে"
      - "বাদ পড়ে, কারণ call টি Spring proxy-র ভেতর দিয়ে যায় না"
      - "দুবার চলে"
      - "অ্যাপ্লিকেশন চালু হতে ব্যর্থ হয়"
    explanation: method security প্রয়োগ হয় bean এর চারপাশের একটি proxy দিয়ে। একই object এর ভেতরের call কখনো proxy পর্যন্ত যায় না।
exercise:
  prompt: >
    সদস্যরা নিজের loan দেখতে পারবে; admin সব loan দেখতে পারবে। starter কোডের canView শুধু admin কে ঢুকতে দেয়, তাই সদস্যরা
    নিজের loan এও 403 পায়। canView ঠিক করুন যাতে loan এর borrower অথবা ROLE_ADMIN ওয়ালা যে কেউ অনুমতি পায়।
  hint: "authority তে ROLE_ADMIN থাকলে অথবা loan.borrower().equals(p.username()) হলে true রিটার্ন করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

authentication বলে **কে** কল করছে। কিন্তু বাস্তবের বেশিরভাগ security বাগ authorization এর: একজন সদস্য URL এ id বদলে অন্য
সদস্যের loan দেখতে পারে, একটি admin endpoint login করা যে কেউ কল করতে পারে, বা উল্টোটা - এক শব্দের গরমিলে admin ই আটকে
যায়। OWASP "Broken Access Control" কে web application এর এক নম্বর ঝুঁকি হিসেবে তালিকাভুক্ত করেছে। এই লেসন দেখায় Spring
Security কীভাবে permission প্রকাশ করে এবং চিরচেনা ফাঁদগুলো কোথায় লুকিয়ে থাকে।

## সহজ ব্যাখ্যা

Spring Security প্রতিটি authenticated ব্যবহারকারীকে **authority** এর একটি তালিকা দেয় - `ROLE_ADMIN`, `ROLE_USER` বা
`book:write` এর মতো সাধারণ string। শেষ পর্যন্ত প্রতিটি যাচাই হলো "তালিকায় কি এই string টি আছে?"।

**role** হলো এমন authority যা `ROLE_<name>` নামকরণ convention মানে। সহায়ক method গুলো এটি জানে:

| আপনি লেখেন | Spring যে authority খোঁজে |
|---|---|
| `hasRole("ADMIN")` | `ROLE_ADMIN` (prefix আপনার হয়ে যোগ হয়) |
| `hasAnyRole("USER", "ADMIN")` | `ROLE_USER` অথবা `ROLE_ADMIN` |
| `hasAuthority("ROLE_ADMIN")` | হুবহু `ROLE_ADMIN` |
| `hasAuthority("book:write")` | হুবহু `book:write` |

ব্যবহারকারী লোড করার সময় `User.withUsername(..).roles("ADMIN")` prefix যোগ করে; `.authorities("ADMIN")` বা
`new SimpleGrantedAuthority("ADMIN")` যোগ করে **না**। দুই convention মিশিয়ে ফেলাই admin এর 403 পাওয়ার সবচেয়ে সাধারণ কারণ।

authorization দুই জায়গায় থাকতে পারে:

1. `SecurityFilterChain` এর **URL rule** - "`/api/books/**` এ লেখার কাজে ADMIN লাগবে" ধরনের মোটা দাগের rule।
2. **Method security** - service method এ `@EnableMethodSecurity` সহ `@PreAuthorize("...")`। ডেটার উপর নির্ভরশীল rule এর
   জন্য ব্যবহার করুন: "একজন সদস্য **নিজের** loan দেখতে পারবে"।

## বাস্তব জীবনের উপমা

authority হলো **উৎসবের রিস্টব্যান্ডের সিল**: "ADULT", "VIP", "BACKSTAGE"। VIP তাঁবুর পাহারাদারকে বলা হয়েছে "VIP সিল যাদের,
তাদের ঢুকতে দিন"। ছাপাখানা যদি ব্যান্ডে "VIP" সিল দেয় অথচ পাহারাদারের নির্দেশিকায় লেখা "STAMP-VIP খুঁজুন", তবে প্রতিটি
আসল VIP ফিরে যাবে - কেউ মিথ্যা বলছে না, দুই পক্ষ শুধু আলাদা বানান ব্যবহার করছে। এটাই `ROLE_` prefix বাগ। আর "শুধু নিজের
loan" rule টি ক্লোকরুমের মতো: বৈধ টোকেনওয়ালা যে কেউ **নিজের** কোট নিতে পারে, যে কোট দেখিয়ে দেবে সেটি নয়।

## ছবিতে ব্যাখ্যা

```text
 user row: nusrat | role=ADMIN
     |  UserDetailsService
     v
 .roles("ADMIN")           -> authorities [ROLE_ADMIN]  -> hasRole("ADMIN")      OK  200
 .authorities("ADMIN")     -> authorities [ADMIN]       -> hasRole("ADMIN")      NO  403
                                                        -> hasAuthority("ADMIN") OK  200

 GET /api/loans/7
   URL rule:     authenticated()                          (filter chain)
   method rule:  @PreAuthorize("hasRole('ADMIN') or @loanSecurity.isOwner(#loanId, authentication)")
```

## কোড উদাহরণ

```java norun
// src/main/java/com/example/library/security/MethodSecurityConfig.java
package com.example.library.security;

import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;

@Configuration
@EnableMethodSecurity      // enables @PreAuthorize / @PostAuthorize (prePostEnabled is true by default)
public class MethodSecurityConfig {
}
```

```java norun
// src/main/java/com/example/library/loan/LoanSecurity.java
package com.example.library.loan;

import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Component;

@Component("loanSecurity")
public class LoanSecurity {
    private final LoanRepository loanRepository;

    public LoanSecurity(LoanRepository loanRepository) {
        this.loanRepository = loanRepository;
    }

    public boolean isOwner(Long loanId, Authentication authentication) {
        return loanRepository.findById(loanId)
                .map(loan -> loan.getBorrowerEmail().equals(authentication.getName()))
                .orElse(false);
    }
}
```

```java norun
// src/main/java/com/example/library/loan/LoanService.java (excerpt)
package com.example.library.loan;

import java.util.List;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class LoanService {
    private final LoanRepository loanRepository;

    public LoanService(LoanRepository loanRepository) {
        this.loanRepository = loanRepository;
    }

    @PreAuthorize("hasRole('ADMIN') or @loanSecurity.isOwner(#loanId, authentication)")
    public LoanResponse findById(Long loanId) {
        return loanRepository.findById(loanId).map(LoanResponse::from).orElseThrow();
    }

    @PreAuthorize("hasRole('ADMIN') or #email == authentication.name")
    public List<LoanResponse> activeLoansOf(String email) {
        return loanRepository.findByBorrowerEmailAndReturnedAtIsNull(email).stream()
                .map(LoanResponse::from).toList();
    }

    @PreAuthorize("hasRole('ADMIN')")
    public List<LoanResponse> overdue() {
        return loanRepository.findOverdue(java.time.LocalDate.now()).stream().map(LoanResponse::from).toList();
    }
}
```

আগের লেসনের URL rule গুলো প্রথম, মোটা দাগের প্রতিরক্ষা হিসেবে থাকে: সদস্যরা `POST /api/loans` করতে পারে, বই লিখতে পারে
শুধু admin।

```java norun
.authorizeHttpRequests(auth -> auth
    .requestMatchers(HttpMethod.GET, "/api/books/**").authenticated()
    .requestMatchers("/api/books/**").hasRole("ADMIN")
    .requestMatchers(HttpMethod.POST, "/api/loans").hasAnyRole("USER", "ADMIN")
    .requestMatchers("/api/loans/**").authenticated()        // details checked by @PreAuthorize
    .anyRequest().authenticated())
```

এই উদাহরণে সদস্যের username হলো তার e-mail ঠিকানা, তাই `authentication.getName()` কে `borrowerEmail` এর সাথে তুলনা করা
যায়।

## ধাপে ধাপে বিশ্লেষণ

1. `@EnableMethodSecurity` annotation-ভিত্তিক যাচাই চালু করে। Spring `LoanService` কে একটি proxy তে মুড়ে দেয়, যা method
   body চলার **আগে** expression টি যাচাই করে; ফল `false` হলে `AccessDeniedException` ছোড়ে, যা 403 হয়ে যায়।
2. SpEL এর ভেতরে `hasRole('ADMIN')` URL helper এর মতোই আচরণ করে: `ROLE_ADMIN` যাচাই করে।
3. `#loanId` ওই নামের method parameter কে বোঝায়; `authentication` হলো বর্তমান ব্যবহারকারী।
4. `@loanSecurity.isOwner(...)` নাম দিয়ে একটি bean কল করে। জটিল যাচাই bean এ সরালে expression গুলো পড়ার ও test করার মতো
   থাকে।
5. `activeLoansOf` একটি argument কে সরাসরি login করা ব্যবহারকারীর সাথে তুলনা করে: URL rule রিকোয়েস্ট ঢুকতে দিলেও অন্যের
   loan চাওয়া সদস্য প্রত্যাখ্যাত হয়।
6. URL rule ও method rule একে অপরের পরিপূরক: প্রান্তে মোটা দাগের filter, business logic এর পাশে ডেটা-সচেতন rule।
7. proxy শুধু bean এর **বাইরে থেকে** আসা call আটকায় বলে, একই `LoanService` এর অন্য method থেকে `findById` কল করলে
   (self-invocation) যাচাইটি বাদ পড়ে - `@Transactional` এর মতো একই proxy নিয়ম।

## আরেকটি উদাহরণ

বাস্তব সিস্টেম দ্রুতই "admin কিনা" এর গণ্ডি ছাড়িয়ে যায়। একটি প্রচলিত design হলো `book:write` এর মতো **permission** কে
authority হিসেবে রাখা, আর প্রতিটি role তার এক গুচ্ছ permission নিয়ে আসে। এই মডেলটি চারজন ব্যবহারকারীর authority বানায়
এবং কে কোন কাজ করতে পারে তা প্রিন্ট করে।

```java
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

public class Main {
    static final Map<String, Set<String>> PERMISSIONS = Map.of(
            "MEMBER", Set.of("book:read", "loan:create"),
            "LIBRARIAN", Set.of("book:read", "book:write", "loan:create"),
            "AUDITOR", Set.of("book:read", "loan:read-all"));

    // what a UserDetailsService would hand to Spring: the role AND its permissions
    static Set<String> authoritiesOf(List<String> roles) {
        Set<String> result = new LinkedHashSet<>();
        for (String role : roles) {
            result.add("ROLE_" + role);
            result.addAll(PERMISSIONS.getOrDefault(role, Set.of()));
        }
        return result;
    }

    public static void main(String[] args) {
        Map<String, List<String>> users = Map.of(
                "karim", List.of("MEMBER"),
                "lima", List.of("LIBRARIAN"),
                "omar", List.of("MEMBER", "AUDITOR"),
                "guest", List.of("VISITOR"));
        List<String> operations = List.of("book:read", "book:write", "loan:read-all");

        for (String user : List.of("karim", "lima", "omar", "guest")) {
            Set<String> granted = authoritiesOf(users.get(user));
            StringBuilder row = new StringBuilder(user);
            for (String op : operations) {
                row.append("  ").append(op).append('=').append(granted.contains(op) ? 200 : 403);
            }
            System.out.println(row);
        }
    }
}
```

এখানে নতুন যা আছে:

* একজন ব্যবহারকারীর **একাধিক role** থাকতে পারে; authority হলো সবগুলোর union। `omar` catalogue পড়তে পারে, আবার সব loan ও
  পড়তে পারে।
* যাচাই চায় একটি **permission** (`hasAuthority("book:write")`), role নয়। librarian দের নতুন ক্ষমতা দিতে একটি টেবিল
  বদলালেই চলে, প্রতিটি annotation নয়।
* টেবিলে নেই এমন role (`VISITOR`) শুধু `ROLE_VISITOR` দেয়, তাই সবকিছু 403। অজানা মানে প্রত্যাখ্যাত।
* চারটি সারি হলো: `karim  book:read=200  book:write=403  loan:read-all=403`, তারপর
  `lima  book:read=200  book:write=200  loan:read-all=403`,
  `omar  book:read=200  book:write=403  loan:read-all=200` এবং
  `guest  book:read=403  book:write=403  loan:read-all=403`।

## সাধারণ ভুলগুলো

* **prefix না মেলা।** সংরক্ষিত `ADMIN` + `hasRole("ADMIN")` = 403। একটি convention বেছে নিন: `hasRole` এর সাথে `ROLE_`
  authority, অথবা `hasAuthority-র` সাথে সাধারণ authority।
* **`hasRole("ROLE_ADMIN")` লেখা।** request-matcher DSL এ Spring Security 6 startup এই এটি প্রত্যাখ্যান করে; আপনার নিজের
  যাচাই কোডে এটি নীরবে `ROLE_ROLE_ADMIN` খোঁজে।
* **URL এর id বিশ্বাস করা।** `GET /api/loans/7` কে অবশ্যই যাচাই করতে হবে loan 7 কলকারীর কিনা (IDOR - insecure direct
  object reference)। frontend বোতাম লুকিয়েছে, এর উপর কখনো ভরসা করবেন না।
* **`@EnableMethodSecurity` ভুলে যাওয়া।** এটি ছাড়া প্রতিটি `@PreAuthorize` নীরবে উপেক্ষিত হয়।
* **role অনুযায়ী test না থাকা।** প্রতিটি সুরক্ষিত operation এ প্রতিটি role এর জন্য একটি করে test লিখুন - অনুমোদিত ও
  প্রত্যাখ্যাত দুটোই।

## নিজে চেষ্টা করুন

উপরের উদাহরণ নিয়ে তিনটি ছোট অনুশীলন।

1. **আরেকটি কলাম।** `operations` এ `loan:create` যোগ করুন। *প্রত্যাশিত:* `karim`, `lima` ও `omar` এর জন্য
   `loan:create=200`, আর `guest` এর জন্য `loan:create=403`।
2. **নতুন role।** `book:read`, `book:write` ও `loan:read-all` সহ `ADMIN` নামে একটি role এবং সেটি থাকা `nusrat` নামে একজন
   ব্যবহারকারী যোগ করুন। *প্রত্যাশিত:* `nusrat  book:read=200  book:write=200  loan:read-all=200`।
3. **role যাচাই।** `static boolean hasRole(Set<String> granted, String role)` লিখুন এবং `karim` ও `lima` এর জন্য
   `hasRole(..., "MEMBER")` এর ফল প্রিন্ট করুন। *প্রত্যাশিত:* `true`, তারপর `false`।

annotation লেখার আগে কে কী করতে পারবে তার টেবিলটি লিখে ফেলুন - সেটাই হবে আপনার test এর তালিকা।

## ছোট অ্যাসাইনমেন্ট

উপরের rule গুলো দিয়ে `GET /api/loans/{id}` ও `GET /api/members/{email}/loans` বানান। spring-security-test ব্যবহার করে
`@WithMockUser(username = "karim@lib.org", roles = "USER")` ও `@WithMockUser(roles = "ADMIN")` দিয়ে test লিখুন যা প্রমাণ
করে: একজন সদস্য নিজের loan পড়তে পারে (200), অন্য সদস্যেরটা নয় (403), admin দুটোই পারে, আর anonymous রিকোয়েস্ট 401 পায়।
তারপর ইচ্ছা করে user loader টি `.authorities(role)` দিয়ে ভেঙে দেখুন কোন test গুলো ব্যর্থ হয়।

## সারসংক্ষেপ

* authority হলো string; role হলো `ROLE_<name>` নামের authority।
* `hasRole("ADMIN")` যাচাই করে `ROLE_ADMIN`; `hasAuthority` যাচাই করে হুবহু string। একটি convention মেনে চলুন।
* মোটা দাগের access এর জন্য URL rule, আর ডেটা-নির্ভর rule এর জন্য (`@EnableMethodSecurity` সহ) `@PreAuthorize` ব্যবহার করুন।
* সবসময় সার্ভারে ownership যাচাই করুন এবং প্রতিটি সুরক্ষিত operation এ প্রতিটি role test করুন।
* এরপর: HTTP Basic এর বদলে stateless JWT access token।
