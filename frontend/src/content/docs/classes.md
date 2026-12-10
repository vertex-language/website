# Classes

Share one object between many names.

A `class` is a shared object. Copying it shares the same object instead of making a new one, and its methods can change its fields.

```snippet:classes
```

## When to use a class

Use a struct for plain data with one owner. Use a class when several parts of a program need to hold the same object and see each other's changes, such as a cache, a counter, or a node in a graph.
