# Values and types

Bind values, choose their types, and convert between them.

## Bind values

`let` binds a value for good, and `var` lets it change. The compiler infers most types, and you can write one after the name when you want to.

```snippet:values
```

## Types

Types are written in lowercase, with their size in the name.

| Kind | Types |
| :--- | :--- |
| Signed integers | `int8` `int16` `int32` `int64` `int` |
| Unsigned integers | `uint8` `uint16` `uint32` `uint64` `uint` |
| Floating point | `float32` `float64` |
| Text | `string` (owned) and `&string` (borrowed) |
| Other | `bool` `char` `never` |

Tuples group values of different types, and arrays hold a fixed number of values of one type. `as` converts between number types.

## Format strings

`println` and `format` take a format string. `{}` prints the next argument, `{name}` prints a variable in scope, and `{:?}` prints a value's debug form.
