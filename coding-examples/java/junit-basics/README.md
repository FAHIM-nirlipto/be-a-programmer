# JUnit 5 basics

A tiny `Calculator` and a test class that shows the JUnit 5 features you will use every day.

## Run

```bash
mvn test
```

You should see `Tests run: 30, Failures: 0, Errors: 0` (parameterized tests count once per input).

## What is in `CalculatorTest`

| Feature | Example |
|---|---|
| `@Test`, `@DisplayName` | `addsTwoNumbers` |
| Arrange / Act / Assert | every test |
| `@BeforeEach` for a fresh object per test | `setUp` |
| `assertThrows` + checking the message | `divideByZeroThrows` |
| `assertAll` (report every failure) | `basicOperations` |
| `@ParameterizedTest` + `@CsvSource` | `addsManyPairs` |
| `@ValueSource` | `recognisesPrimes`, `recognisesNonPrimes` |
| `@MethodSource` with `Arguments` | `averageOf` |
| Comparing doubles with a delta | `averageOf` |
| `@Nested` groups | `AverageEdgeCases` |

## Exercises

1. Add `Calculator.power(int base, int exponent)` and test it with `@CsvSource`, including exponent 0
   and a negative exponent (decide: exception or not?).
2. Break `isPrime` on purpose (e.g. start the loop at 3) and watch which tests fail. Good tests tell
   you *exactly* what broke.
3. Add a test for `subtract(Integer.MIN_VALUE, 1)`.
4. Run a single test: `mvn test -Dtest=CalculatorTest#addsTwoNumbers`.
