# Statements

Statements, how they are separated, and how `let` binds values.

```grammar
Statement ->
      Item
    | LetStatement
    | ExpressionStatement
```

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
