# Structs and methods

Define your own types and give them behavior.

## Define a struct

A struct groups named fields. Fields are separated by line breaks, with no commas.

```snippet:methods
```

## Add methods

Methods go in an `implement` block, or one at a time with a receiver written before the name, as in Go. The receiver says what a method needs:

- `&Point` reads the value
- `&mut Point` changes it
- `Point` takes ownership of it

A function in an `implement` block without a receiver, such as `new`, is called on the type: `Point.new(3, -4)`.

## Derive common behavior

`@derive` writes common trait implementations for you.

```vertex
@derive(Clone, Copy, PartialEq)
enum Status { Todo; Doing; Done }
```
