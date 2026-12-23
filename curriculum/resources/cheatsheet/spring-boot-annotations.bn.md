---
title: "Spring Boot Annotation চিট শিট"
summary: "প্রতিদিন যে Spring Boot 3.5 annotation-গুলো ব্যবহার করেন - bean ও DI, configuration, web, validation, JPA, transaction, security, testing ও docs - এক লাইনের অর্থ ও চিরচেনা ফাঁদগুলো সহ।"
---
# Spring Boot Annotation চিট শিট

Version: Spring Boot 3.5.x, Spring Framework 6.2, Spring Security 6, Java 21। persistence ও validation-এর সব annotation
আসে `jakarta.*` থেকে (`javax.*` থেকে নয়)।

## অ্যাপ্লিকেশন ও configuration

| Annotation | অর্থ | টীকা |
|---|---|---|
| `@SpringBootApplication` | `@Configuration` + `@EnableAutoConfiguration` + `@ComponentScan` | এটি root package-এ রাখুন |
| `@Configuration` | যে class `@Bean` মেথড দিয়ে bean ঘোষণা করে | |
| `@Bean` | মেথডের return value একটি bean হয়ে যায় | যে class-এ annotation দিতে পারেন না তার জন্য |
| `@ConfigurationProperties(prefix = "app.x")` | একগুচ্ছ property-কে একটি record/class-এ bind করে | `@ConfigurationPropertiesScan` দিয়ে register করুন |
| `@Value("${app.x:default}")` | একটি property inject করে | একটি মানের জন্য ঠিক আছে; properties record ব্যবহার করাই ভালো |
| `@Profile("dev")` | profile active থাকলেই কেবল bean-টি থাকে | "no bean found"-এর একটি সাধারণ কারণ |
| `@ConditionalOnMissingBean`, `@ConditionalOnProperty` | শর্তসাপেক্ষ bean (auto-configuration-এর ধরনে) | |
| `@EnableScheduling` / `@Scheduled(cron = "0 0 2 * * *")` | নির্ধারিত সময়সূচিতে মেথড চালায় | শুধু একটি instance - নয়তো lock ব্যবহার করুন |
| `@EnableCaching` / `@Cacheable`, `@CacheEvict` | মেথডের ফলাফল cache করে | self-invocation proxy-কে পাশ কাটিয়ে যায় |
| `@EnableAsync` / `@Async` | মেথডটি অন্য thread-এ চালায় | bean-এর বাইরে থেকে ডাকা public মেথড হতে হবে |

## Bean ও dependency injection

| Annotation | অর্থ |
|---|---|
| `@Component` | component scanning-এ পাওয়া সাধারণ bean |
| `@Service` | business logic-এর bean (`@Component`-এর মতোই, তবে উদ্দেশ্য বেশি স্পষ্ট) |
| `@Repository` | data-access bean; exception-কে `DataAccessException`-এ অনুবাদ করার সুবিধা যোগ করে |
| `@Controller` / `@RestController` | web handler; `@RestController` = `@Controller` + `@ResponseBody` |
| `@Autowired` | inject করে; একমাত্র constructor থাকলে ঐচ্ছিক (annotation ছাড়া constructor injection-ই ভালো) |
| `@Primary` | একই টাইপের একাধিক bean মিললে পছন্দের প্রার্থী |
| `@Qualifier("name")` | নাম দিয়ে নির্দিষ্ট bean বেছে নেয় |
| `@Scope("prototype")`, `@RequestScope` | singleton নয় এমন scope (ডিফল্ট singleton) |
| `@PostConstruct` / `@PreDestroy` | lifecycle callback (`jakarta.annotation`) |

```java
@Service
public class LoanService {
    private final LoanRepository loans;
    private final NotificationSender sender;

    public LoanService(LoanRepository loans, @Qualifier("smsSender") NotificationSender sender) {
        this.loans = loans;
        this.sender = sender;
    }
}
```

## Web (Spring MVC)

| Annotation | অর্থ |
|---|---|
| `@RequestMapping("/api/books")` | class-এর ওপর path prefix (অথবা সাধারণ mapping) |
| `@GetMapping`, `@PostMapping`, `@PutMapping`, `@PatchMapping`, `@DeleteMapping` | method + path |
| `@PathVariable Long id` | `/api/books/{id}` |
| `@RequestParam(required = false) String q` | `?q=...` |
| `@RequestBody CreateBookRequest body` | JSON body -> অবজেক্ট |
| `@RequestHeader("Idempotency-Key") String key` | একটি header পড়ে |
| `@ResponseStatus(HttpStatus.CREATED)` | কোনো মেথড বা exception class-এর জন্য নির্দিষ্ট status |
| `@RestControllerAdvice` | সব controller-এর জন্য global exception handling |
| `@ExceptionHandler(BookNotFoundException.class)` | একটি exception (ও তার subclass)-কে একটি রেসপন্সে map করে |
| `@CrossOrigin(origins = "http://localhost:5173")` | একটি controller-এর জন্য CORS (অথবা globally configure করুন) |
| `@PageableDefault(size = 20, sort = "title")` | `Pageable` parameter-এর ডিফল্ট paging |

## Validation (`jakarta.validation`)

| Annotation | কী যাচাই করে |
|---|---|
| `@Valid` | `@RequestBody`-র validation চালু করে (বা ভেতরের অবজেক্টেও cascade করে) |
| `@Validated` | class-এর ওপর: `@PathVariable`/`@RequestParam` constraint ও মেথডের parameter validate করে |
| `@NotNull`, `@NotEmpty`, `@NotBlank` | null নয় / খালি নয় / শুধু whitespace নয় |
| `@Size(min, max)`, `@Min`, `@Max`, `@Positive`, `@PositiveOrZero` | দৈর্ঘ্য ও সংখ্যা |
| `@Email`, `@Pattern(regexp = ...)` | ফরম্যাট |
| `@Past`, `@PastOrPresent`, `@Future` | তারিখ |

`spring-boot-starter-validation` লাগে। `@Valid` না দিলে constraint-গুলো কখনোই যাচাই হয় না।

## JPA ও transaction

| Annotation | অর্থ |
|---|---|
| `@Entity`, `@Table(name = "book")` | persistent class ও তার টেবিল |
| `@Id`, `@GeneratedValue(strategy = GenerationType.IDENTITY)` | ডেটাবেসের তৈরি করা primary key |
| `@Column(nullable = false, unique = true, length = 200)` | column-এর বিবরণ |
| `@ManyToOne(fetch = FetchType.LAZY)` + `@JoinColumn(name = "author_id")` | সম্পর্কের owning side; LAZY স্পষ্ট করে লিখে দিন |
| `@OneToMany(mappedBy = "author")` | inverse side (কোনো column নেই) |
| `@Version` | optimistic locking-এর column |
| `@Enumerated(EnumType.STRING)` | enum নাম হিসেবে রাখুন, ordinal হিসেবে কখনো নয় |
| `@Query("select b from Book b join fetch b.author")` | repository মেথডে custom JPQL |
| `@EntityGraph(attributePaths = "author")` | একই কুয়েরিতে association আনে (N+1 সমাধান করে) |
| `@Param("name")` | কুয়েরি parameter-এর নাম দেয় |
| `@Transactional` / `@Transactional(readOnly = true)` | প্রতি call-এ একটি transaction; unchecked exception হলে rollback |
| `@TransactionalEventListener` | commit-এর পরে একটি event handle করে |

`@Transactional` কাজ করে proxy-র মাধ্যমে: এটি **অন্য bean থেকে** ডাকা public মেথডে প্রযোজ্য। `rollbackFor = Exception.class`
যোগ না করলে checked exception-এ rollback হয় না।

## Security (Spring Security 6)

| Annotation / bean | অর্থ |
|---|---|
| `@Bean SecurityFilterChain` | URL rule, session policy, filter (`authorizeHttpRequests`, `requestMatchers`) |
| `@EnableMethodSecurity` | `@PreAuthorize` ও সমগোত্রীয়গুলো চালু করে |
| `@PreAuthorize("hasRole('ADMIN') or #email == authentication.name")` | মেথড চলার আগে যাচাই |
| `@AuthenticationPrincipal` | বর্তমান user-কে controller মেথডে inject করে |

`hasRole("ADMIN")` যাচাই করে `ROLE_ADMIN` authority; `hasAuthority("ADMIN")` যাচাই করে হুবহু `ADMIN`।

## Testing

| Annotation | কী load করে | কখন ব্যবহার করবেন |
|---|---|---|
| `@SpringBootTest` | পুরো context | অল্প কয়েকটি end-to-end টেস্ট |
| `@WebMvcTest(BookController.class)` | MVC slice + security + advice | controller, validation, error JSON |
| `@DataJpaTest` | JPA slice, প্রতি টেস্টে rollback | repository ও কুয়েরি |
| `@AutoConfigureMockMvc` | `@SpringBootTest`-এ `MockMvc` | |
| `@MockitoBean` / `@MockitoSpyBean` | context-এ mock/spy bean | deprecated `@MockBean`/`@SpyBean`-এর বদলি (Boot 3.4+) |
| `@WithMockUser(roles = "ADMIN")` | নকল authenticated user | spring-security-test |
| `@Testcontainers` + `@Container` + `@ServiceConnection` | Docker-এ আসল PostgreSQL, auto-wired | Boot 3.1+ |
| `@ActiveProfiles("test")` | টেস্টে একটি profile active করে | |
| `@Sql("/seed.sql")` | টেস্টের আগে SQL চালায় | |

## API documentation (springdoc-openapi 2.8)

| Annotation | অর্থ |
|---|---|
| `@Tag(name = "Books")` | operation-গুলো দলবদ্ধ করে |
| `@Operation(summary = "Create a book")` | একটি operation-এর বর্ণনা |
| `@ApiResponse(responseCode = "404", description = "...")` | রেসপন্স নথিভুক্ত করে, বিশেষ করে error |
| `@Parameter(description = "...", example = "1")` | একটি parameter-এর বর্ণনা |
| `@Schema(example = "Clean Code")` | DTO field-এর বর্ণনা |

## মনে রাখার মতো ফাঁদ

* `@SpringBootApplication` package-এর বাইরের class scan হয় না -> `NoSuchBeanDefinitionException`।
* Self-invocation (`this.method()`) করলে `@Transactional`, `@Cacheable`, `@Async` ও `@PreAuthorize` বাদ পড়ে যায়।
* `@ManyToOne` ডিফল্টভাবে EAGER - `fetch = FetchType.LAZY` লিখে দিন।
* Boot 3-এ `javax.persistence` / `javax.validation` import কাজ করে না; `jakarta.*` ব্যবহার করুন।
* `@Valid` ভুলে গেলে = কোনো validation নেই; `@EnableMethodSecurity` ভুলে গেলে = `@PreAuthorize` নীরবে উপেক্ষিত।
