---
id: spring-security-authorization
title: "Authorization: Roles, Authorities and Method Security"
module: spring-security
order: 2
difficulty: intermediate
minutes: 40
language: java
prerequisites: [spring-security]
objectives:
  - Explain the difference between roles and authorities and the ROLE_ prefix convention.
  - Choose correctly between hasRole and hasAuthority.
  - Protect service methods with @EnableMethodSecurity and @PreAuthorize, including ownership checks.
  - Test authorization rules per role so regressions are caught early.
challenges: [spring-security-ch-role-prefix-mission, spring-security-ch-401-vs-403]
quiz:
  - type: choice
    question: "A user has the single authority \"ROLE_ADMIN\". Which check passes?"
    options:
      - "hasAuthority(\"ADMIN\")"
      - "hasRole(\"ADMIN\")"
      - "hasRole(\"ROLE_ROLE_ADMIN\")"
      - "hasAuthority(\"admin\")"
    answer: 1
    explanation: hasRole("ADMIN") looks for the authority ROLE_ADMIN. hasAuthority compares the exact string.
  - type: choice
    question: Your UserDetailsService builds authorities with new SimpleGrantedAuthority(user.getRole()), and the role column contains ADMIN. What happens on an endpoint protected by hasRole("ADMIN")?
    options:
      - "200 - Spring adds the prefix to the stored authority automatically"
      - "403 - the user has authority ADMIN but the rule needs ROLE_ADMIN"
      - "401 - the user cannot log in"
      - "500 - Spring cannot compare the strings"
    answer: 1
    explanation: Authentication works (so not 401), but the strings do not match. Use "ROLE_" + role, User.roles(...), or hasAuthority("ADMIN").
  - type: choice
    question: Which expression lets a member see only their own loans, while admins see all?
    options:
      - "@PreAuthorize(\"hasRole('USER')\")"
      - "@PreAuthorize(\"hasRole('ADMIN') or #email == authentication.name\")"
      - "@PreAuthorize(\"permitAll()\")"
      - "@PreAuthorize(\"isAnonymous()\")"
    answer: 1
    explanation: Method security can compare method arguments (#email) with the current user (authentication.name).
  - type: output
    question: "What does this plain-Java code print?"
    code: |
      Set<String> authorities = Set.of("ROLE_USER");
      String role = "ADMIN";
      System.out.println(authorities.contains("ROLE_" + role) + " " + authorities.contains("ROLE_USER"));
    answer: "false true"
    explanation: hasRole-style checks prepend ROLE_ before comparing with the granted authorities.
  - type: output
    question: "A plain-Java model of roles(...) versus authorities(...). What does it print?"
    code: |
      Set<String> fromRoles = Set.of("ROLE_" + "ADMIN");
      Set<String> fromAuthorities = Set.of("ADMIN");
      String needed = "ROLE_ADMIN";
      System.out.println(fromRoles.contains(needed) + " " + fromAuthorities.contains(needed));
    answer: "true false"
    explanation: roles("ADMIN") stores ROLE_ADMIN, which hasRole("ADMIN") looks for; authorities("ADMIN") stores the bare word.
  - type: choice
    question: "findById has @PreAuthorize, and another method in the same service calls it with this.findById(id). What happens to the check?"
    options:
      - "It runs as usual"
      - "It is skipped, because the call does not pass through the Spring proxy"
      - "It runs twice"
      - "The application fails to start"
    answer: 1
    explanation: Method security is applied by a proxy around the bean. A call inside the same object never reaches the proxy.
exercise:
  prompt: >
    Members may view their own loans; admins may view every loan. The starter's canView only lets admins through,
    so members get 403 for their own loans. Fix canView so it allows the loan's borrower OR anyone with
    ROLE_ADMIN.
  language: java
  starter: |
    import java.util.List;
    import java.util.Map;
    import java.util.Set;

    public class Main {
        record Principal(String username, Set<String> authorities) {}
        record Loan(long id, String borrower, String title) {}

        static boolean canView(Principal p, Loan loan) {
            // TODO: owners may see their own loans too
            return p.authorities().contains("ROLE_ADMIN");
        }

        public static void main(String[] args) {
            Map<String, Principal> users = Map.of(
                    "karim", new Principal("karim", Set.of("ROLE_USER")),
                    "mitu", new Principal("mitu", Set.of("ROLE_USER")),
                    "nusrat", new Principal("nusrat", Set.of("ROLE_ADMIN")));
            Map<Long, Loan> loans = Map.of(
                    1L, new Loan(1, "karim", "Clean Code"),
                    2L, new Loan(2, "mitu", "Effective Java"));
            List<String[]> requests = List.of(
                    new String[] {"karim", "1"}, new String[] {"karim", "2"},
                    new String[] {"nusrat", "1"}, new String[] {"mitu", "2"});
            for (String[] r : requests) {
                Loan loan = loans.get(Long.parseLong(r[1]));
                int status = canView(users.get(r[0]), loan) ? 200 : 403;
                System.out.println(r[0] + " views loan " + r[1] + " -> " + status);
            }
        }
    }
  expectedOutput: |
    karim views loan 1 -> 200
    karim views loan 2 -> 403
    nusrat views loan 1 -> 200
    mitu views loan 2 -> 200
  hint: "Return true when the authorities contain ROLE_ADMIN or when loan.borrower().equals(p.username())."
  solution: |
    import java.util.List;
    import java.util.Map;
    import java.util.Set;

    public class Main {
        record Principal(String username, Set<String> authorities) {}
        record Loan(long id, String borrower, String title) {}

        static boolean canView(Principal p, Loan loan) {
            return p.authorities().contains("ROLE_ADMIN") || loan.borrower().equals(p.username());
        }

        public static void main(String[] args) {
            Map<String, Principal> users = Map.of(
                    "karim", new Principal("karim", Set.of("ROLE_USER")),
                    "mitu", new Principal("mitu", Set.of("ROLE_USER")),
                    "nusrat", new Principal("nusrat", Set.of("ROLE_ADMIN")));
            Map<Long, Loan> loans = Map.of(
                    1L, new Loan(1, "karim", "Clean Code"),
                    2L, new Loan(2, "mitu", "Effective Java"));
            List<String[]> requests = List.of(
                    new String[] {"karim", "1"}, new String[] {"karim", "2"},
                    new String[] {"nusrat", "1"}, new String[] {"mitu", "2"});
            for (String[] r : requests) {
                Loan loan = loans.get(Long.parseLong(r[1]));
                int status = canView(users.get(r[0]), loan) ? 200 : 403;
                System.out.println(r[0] + " views loan " + r[1] + " -> " + status);
            }
        }
    }
---

## Why it matters

Authentication tells you **who** is calling. Most real security bugs, however, are authorization bugs: a member
who can see other members' loans by changing an id in the URL, an admin endpoint that anyone logged in can call,
or the opposite - an admin locked out because of a one-word mismatch. OWASP lists "Broken Access Control" as the
number one web application risk. This lesson shows how Spring Security expresses permissions and where the
classic traps hide.

## The simple explanation

Spring Security grants every authenticated user a list of **authorities** - plain strings such as `ROLE_ADMIN`,
`ROLE_USER` or `book:write`. Every check is ultimately "does the list contain this string?".

A **role** is just an authority that follows the naming convention `ROLE_<name>`. The helpers know this:

| You write | Spring checks for the authority |
|---|---|
| `hasRole("ADMIN")` | `ROLE_ADMIN` (prefix added for you) |
| `hasAnyRole("USER", "ADMIN")` | `ROLE_USER` or `ROLE_ADMIN` |
| `hasAuthority("ROLE_ADMIN")` | `ROLE_ADMIN` exactly |
| `hasAuthority("book:write")` | `book:write` exactly |

When loading users, `User.withUsername(..).roles("ADMIN")` adds the prefix; `.authorities("ADMIN")` or
`new SimpleGrantedAuthority("ADMIN")` do **not**. Mixing the two conventions is the most common reason an admin
receives 403.

Authorization can live in two places:

1. **URL rules** in the `SecurityFilterChain` - coarse rules like "writes on `/api/books/**` need ADMIN".
2. **Method security** - `@EnableMethodSecurity` plus `@PreAuthorize("...")` on service methods. Use it for rules
   that depend on the data: "a member may view **their own** loans".

## Real-world analogy

Authorities are the **stamps on a festival wristband**: "ADULT", "VIP", "BACKSTAGE". A guard at the VIP tent is
told "let in people with the VIP stamp". If the printing company stamped the bands with "VIP" but the guard's
instruction card says "look for STAMP-VIP", every real VIP is turned away - no one is lying, the two sides simply
use different spellings. That is the `ROLE_` prefix bug. And the "own loans only" rule is like a coat-check: anyone
with a valid ticket may collect **their** coat, not any coat they point at.

## Visual explanation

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

## Code example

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

The URL rules from the previous lesson stay as the first, coarse line of defence: members may `POST /api/loans`,
only admins may write books.

```java norun
.authorizeHttpRequests(auth -> auth
    .requestMatchers(HttpMethod.GET, "/api/books/**").authenticated()
    .requestMatchers("/api/books/**").hasRole("ADMIN")
    .requestMatchers(HttpMethod.POST, "/api/loans").hasAnyRole("USER", "ADMIN")
    .requestMatchers("/api/loans/**").authenticated()        // details checked by @PreAuthorize
    .anyRequest().authenticated())
```

In this example a member's username is their e-mail address, so `authentication.getName()` can be compared with
`borrowerEmail`.

## Step-by-step walkthrough

1. `@EnableMethodSecurity` activates annotation-based checks. Spring wraps `LoanService` in a proxy that evaluates
   the expression **before** the method body runs; a `false` result throws `AccessDeniedException`, which becomes 403.
2. `hasRole('ADMIN')` inside SpEL behaves like the URL helper: it checks `ROLE_ADMIN`.
3. `#loanId` refers to the method parameter of that name; `authentication` is the current user.
4. `@loanSecurity.isOwner(...)` calls a bean by name. Moving complex checks into a bean keeps the expressions
   readable and testable.
5. `activeLoansOf` compares an argument with the logged-in user directly: a member asking for someone else's
   loans is rejected even though the URL rule allowed the request.
6. URL rules and method rules complement each other: coarse filters at the edge, data-aware rules next to the
   business logic.
7. Because the proxy intercepts calls **from outside** the bean, calling `findById` from another method of the
   same `LoanService` (self-invocation) skips the check - the same proxy rule as `@Transactional`.

## Another worked example

Real systems quickly outgrow "admin or not". A common design keeps **permissions** such as `book:write` as
authorities and lets each role bring a set of them. This model builds the authorities of four users and prints which
operations each may perform.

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

What is new here:

* One user may have **several roles**; the authorities are the union of all of them. `omar` can read the catalogue
  and also read all loans.
* The checks ask for a **permission** (`hasAuthority("book:write")`), not for a role. Giving librarians a new ability
  means changing one table, not every annotation.
* A role that is not in the table (`VISITOR`) grants only `ROLE_VISITOR`, so everything is 403. Unknown means denied.
* The four rows are: `karim  book:read=200  book:write=403  loan:read-all=403`, then
  `lima  book:read=200  book:write=200  loan:read-all=403`,
  `omar  book:read=200  book:write=403  loan:read-all=200` and
  `guest  book:read=403  book:write=403  loan:read-all=403`.

## Common mistakes

* **Prefix mismatch.** Stored `ADMIN` + `hasRole("ADMIN")` = 403. Pick one convention: `ROLE_` authorities with
  `hasRole`, or plain authorities with `hasAuthority`.
* **Writing `hasRole("ROLE_ADMIN")`.** In the request-matcher DSL Spring Security 6 rejects this at startup; inside
  your own custom checks it silently searches for `ROLE_ROLE_ADMIN`.
* **Trusting ids from the URL.** `GET /api/loans/7` must check that loan 7 belongs to the caller (IDOR - insecure
  direct object reference). Never rely on the frontend hiding a button.
* **Forgetting `@EnableMethodSecurity`.** Without it every `@PreAuthorize` is silently ignored.
* **No tests per role.** Write one test for each role on each protected operation - allowed and denied.

## Try it yourself

Three short drills on the worked example.

1. **One more column.** Add `loan:create` to `operations`. *Expected:* `loan:create=200` for `karim`, `lima` and
   `omar`, and `loan:create=403` for `guest`.
2. **A new role.** Add a role `ADMIN` with `book:read`, `book:write` and `loan:read-all`, and a user `nusrat` who has
   it. *Expected:* `nusrat  book:read=200  book:write=200  loan:read-all=200`.
3. **Role check.** Write `static boolean hasRole(Set<String> granted, String role)` and print the result of
   `hasRole(..., "MEMBER")` for `karim` and for `lima`. *Expected:* `true`, then `false`.

Write the table of who may do what before you write the annotations - it becomes your list of tests.

## Mini assignment

Implement `GET /api/loans/{id}` and `GET /api/members/{email}/loans` with the rules above. Using
spring-security-test, write tests with `@WithMockUser(username = "karim@lib.org", roles = "USER")` and
`@WithMockUser(roles = "ADMIN")` that prove: a member can read their own loan (200), not another member's (403),
an admin can read both, and an anonymous request gets 401. Then deliberately break the user loader to use
`.authorities(role)` and watch which tests fail.

## Summary

* Authorities are strings; roles are authorities named `ROLE_<name>`.
* `hasRole("ADMIN")` checks `ROLE_ADMIN`; `hasAuthority` checks the exact string. Keep one convention.
* Use URL rules for coarse access and `@PreAuthorize` (with `@EnableMethodSecurity`) for data-dependent rules.
* Always check ownership on the server and test every role on every protected operation.
* Next: replacing HTTP Basic with stateless JWT access tokens.
