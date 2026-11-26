package com.beaprogrammer.examples;

import java.util.List;

/** A small class to practise testing on. Each method has at least one edge case worth a test. */
public class Calculator {

    public int add(int a, int b) {
        return Math.addExact(a, b); // throws ArithmeticException on overflow instead of wrapping around
    }

    public int subtract(int a, int b) {
        return Math.subtractExact(a, b);
    }

    public int multiply(int a, int b) {
        return Math.multiplyExact(a, b);
    }

    /** Integer division. Dividing by zero is a caller mistake, so we fail loudly. */
    public int divide(int a, int b) {
        if (b == 0) {
            throw new IllegalArgumentException("Cannot divide by zero");
        }
        return a / b;
    }

    /** Average of the numbers; an empty list has no average. */
    public double average(List<Integer> numbers) {
        if (numbers == null || numbers.isEmpty()) {
            throw new IllegalArgumentException("Need at least one number");
        }
        return numbers.stream().mapToInt(Integer::intValue).average().orElseThrow();
    }

    public boolean isPrime(int n) {
        if (n < 2) {
            return false;
        }
        for (int i = 2; (long) i * i <= n; i++) {
            if (n % i == 0) {
                return false;
            }
        }
        return true;
    }
}
