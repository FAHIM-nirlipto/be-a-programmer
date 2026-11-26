# Unit testing fundamentals

A unit test checks one small piece of behaviour, such as a single function, in isolation.
Good unit tests are fast, run without a network or database, and give the same result every
time they run.

## Arrange, act, assert

Most tests follow three steps. Arrange: build the inputs and objects the test needs. Act:
call the code under test exactly once. Assert: check the result. Keeping these steps
visible makes a failing test easy to understand.

## Test doubles

When the code under test talks to something slow or unpredictable, such as a web service,
replace that dependency with a test double. A stub returns canned answers. A mock also
records how it was called so the test can verify the interaction. In Python,
`unittest.mock.patch` temporarily replaces an object for the duration of one test.

## What to test

Test the normal case, the edge cases (empty input, one item, maximum size) and the error
cases. A test that only covers the happy path gives false confidence. Name tests after the
behaviour they check, for example `test_rejects_grade_above_twelve`.

## Test-driven development

In test-driven development (TDD) you write a failing test first, then write just enough
code to make it pass, then refactor while keeping the tests green. The cycle is often
called red, green, refactor.

## Coverage

Code coverage measures which lines ran during the tests. High coverage does not prove the
code is correct, but low coverage shows where bugs can hide unnoticed.
