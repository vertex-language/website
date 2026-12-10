# Testing

Write tests next to your code and run them with one command.

Mark a function with `@test` to make it a test. Tests can be sync or `async`.

```snippet:tests
```

## Run tests

`vertex test` builds every test into a runner and runs them all. Pass a filter to run only the tests whose names match.

```bash
vertex test
vertex test doubles
```

## Assertions

`assertEq(a, b)` fails the test when `a` and `b` differ, and prints both. `assert(condition)` fails when the condition is false.
