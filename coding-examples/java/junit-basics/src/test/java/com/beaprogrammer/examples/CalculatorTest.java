package com.beaprogrammer.examples;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.MethodSource;
import org.junit.jupiter.params.provider.ValueSource;

import java.util.List;
import java.util.stream.Stream;

import static org.junit.jupiter.api.Assertions.assertAll;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * A tour of JUnit 5. Every test follows Arrange / Act / Assert.
 * Run with: mvn test
 */
@DisplayName("Calculator")
class CalculatorTest {

    private Calculator calculator;

    // Runs before EVERY test, so each test gets a fresh object and tests cannot affect each other.
    @BeforeEach
    void setUp() {
        calculator = new Calculator();
    }

    // ---- 1. A plain test --------------------------------------------------------------------------

    @Test
    @DisplayName("2 + 3 = 5")
    void addsTwoNumbers() {
        // Arrange: done in setUp()
        // Act
        int result = calculator.add(2, 3);
        // Assert: expected value first, actual second
        assertEquals(5, result);
    }

    // ---- 2. Testing exceptions --------------------------------------------------------------------

    @Test
    void divideByZeroThrows() {
        IllegalArgumentException e = assertThrows(IllegalArgumentException.class,
                () -> calculator.divide(10, 0));
        assertEquals("Cannot divide by zero", e.getMessage());
    }

    @Test
    void addOverflowThrowsInsteadOfWrapping() {
        assertThrows(ArithmeticException.class, () -> calculator.add(Integer.MAX_VALUE, 1));
    }

    // ---- 3. Several assertions that all get reported ---------------------------------------------

    @Test
    void basicOperations() {
        // assertAll runs every check and reports all failures, not just the first one.
        assertAll(
                () -> assertEquals(1, calculator.subtract(3, 2)),
                () -> assertEquals(6, calculator.multiply(2, 3)),
                () -> assertEquals(2, calculator.divide(7, 3)) // integer division truncates
        );
    }

    // ---- 4. Parameterized tests: one test method, many inputs ------------------------------------

    @ParameterizedTest(name = "{0} + {1} = {2}")
    @CsvSource({
            "0,   0,   0",
            "1,   1,   2",
            "-5,  5,   0",
            "-3, -4,  -7",
            "100, 250, 350"
    })
    void addsManyPairs(int a, int b, int expected) {
        assertEquals(expected, calculator.add(a, b));
    }

    @ParameterizedTest(name = "{0} is prime")
    @ValueSource(ints = {2, 3, 5, 7, 11, 13, 97, 7919})
    void recognisesPrimes(int n) {
        assertTrue(calculator.isPrime(n));
    }

    @ParameterizedTest(name = "{0} is not prime")
    @ValueSource(ints = {-7, 0, 1, 4, 9, 15, 100, 7917})
    void recognisesNonPrimes(int n) {
        assertFalse(calculator.isPrime(n));
    }

    /** {@code @MethodSource} is the most flexible source: any objects, built in Java code. */
    static Stream<Arguments> averages() {
        return Stream.of(
                Arguments.of(List.of(5), 5.0),
                Arguments.of(List.of(1, 2), 1.5),
                Arguments.of(List.of(-2, 2, 6), 2.0)
        );
    }

    @ParameterizedTest(name = "average of {0} is {1}")
    @MethodSource("averages")
    void averageOf(List<Integer> numbers, double expected) {
        // Floating-point results need a tolerance (delta) instead of exact equality.
        assertEquals(expected, calculator.average(numbers), 0.0001);
    }

    // ---- 5. @Nested groups related tests --------------------------------------------------------

    @Nested
    @DisplayName("average() with bad input")
    class AverageEdgeCases {

        @Test
        void emptyListThrows() {
            assertThrows(IllegalArgumentException.class, () -> calculator.average(List.of()));
        }

        @Test
        void nullThrows() {
            assertThrows(IllegalArgumentException.class, () -> calculator.average(null));
        }
    }
}
