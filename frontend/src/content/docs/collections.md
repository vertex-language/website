# Collections

Store and transform groups of values.

`Vec`, `HashMap` and iterators come with the usual transformations, and `vec[…]` builds a vector.

```snippet:collections
```

## Vectors

`Vec<T>` is a growable list. Build one with `vec[1, 2, 3]` or `Vec.new()`, then `push`, `sort`, and index into it.

## Maps

`HashMap<K, V>` maps keys to values. `entry(key).orInsert(value)` gets a value or inserts a default in one step. Import it from `collections`.

## Iterators

`iter()` walks a collection without consuming it. `filter`, `map`, `enumerate` and `sum` build up a pipeline, and `collect()` runs it into a new collection.
