# Statements

Statements, how they are separated, and how `let` binds values.

```grammar
Statement ->
      Item
    | LetStatement
    | ErrorCheck
    | ExpressionStatement
```

*Error checks*

```grammar
ErrorCheck ->
    OuterAttribute* ( `let` | `var` ) ErrorPattern ( `:` Type )? `=` Expression Terminator
    `if` IDENTIFIER `!=` NilExpression BlockExpression
        ( `else` ( BlockExpression | IfExpression ) )?

ErrorPattern ->
      IDENTIFIER
    | `(` ( PatternNoTopAlt `,` )+ IDENTIFIER `,`? `)`
```

- `ErrorCheck`: `let (x, err) = f()` and `if err != nil`, as one form: the `IDENTIFIER` after `if` is the one in the `ErrorPattern`. It is a `match` on the `Result`. The `err` exists only in the first block. The other names are declared around the whole check and get their values where there was no error, so using one after a first block that carries on is a use of an uninitialized variable. A `let` whose pattern ends in `err` with no check right after it is an error.

*`let` statements*

```grammar
LetStatement ->
    OuterAttribute* ( `let` | `var` ) PatternNoTopAlt ( `:` Type )?
    (
          `=` Expression
        | `=` Expression _except [LazyBooleanExpression] or end with a `}`_
              `else` BlockExpression
    )?
```

*Expression statements*

```grammar
ExpressionStatement ->
      ExpressionWithoutBlock
    | ExpressionWithBlock
```
