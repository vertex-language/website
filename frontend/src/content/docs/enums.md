# Enums and matching

Model data that can take one of several shapes.

## Define an enum

Enum variants can carry data. Variants are separated by line breaks, or by `;` when they share a line.

```snippet:enums
```

## Match every case

`match` compares a value against patterns in order and runs the first arm that fits. The compiler checks that every variant is handled, so adding a variant points you at every `match` that needs updating.

Variants are named through their enum, as in `Shape.Circle` and `Status.Done`.

## Option

`Option<T>` is an enum with two variants, `Some(value)` and `None`. Vertex has no null: a value that might be missing has type `Option`, and `match` makes you handle both cases.

```vertex
match req.path().stripPrefix("/hello/") {
    Some(name) => Response.fromText(format("hello, {name}!"))
    None => Response.notFound()
}
```
