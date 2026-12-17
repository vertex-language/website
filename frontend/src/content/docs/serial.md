# Serialization and JSON

Serialize and deserialize Vertex types with `@derive(Serialize, Deserialize)`, work with typed or dynamic JSON, and preserve key order with `IndexMap`.

## Add the packages

```bash
vertex add serial -F derive
vertex add json
```

```snippet:json
```

## Derive attributes

`@derive(Serialize, Deserialize)` generates implementations for structs and enums, controlled with `@serial(...)`:

- `@serial(renameAll = "snake_case")` — rename all fields or variants (`camelCase`, `snake_case`, `kebab-case`, `PascalCase`).
- `@serial(rename = "hidden_size", alias = "d_model")` — customize wire names and accepted aliases.
- `@serial(default)` — fall back to `Default.default()` when a field is omitted.
- `@serial(skipSerializingIf = "Option.isNone")` — omit empty optional fields.
- `@serial(tag = "type")` / `@serial(untagged)` / `@serial(other)` — control enum tagging.

## Dynamic JSON values

Build or inspect untyped JSON documents with `json.Value` and the `json.value(...)` macro:

```vertex
import "json"
import { fromStr, toString, Value } from "json"

func main() -> json.Result<()> {
    let payload = json.value({
        "model": "vertex-1",
        "temperature": 0.5,
        "stream": false,
    })
    let encoded = toString(&payload)?
    let parsed: Value = fromStr(encoded.asStr())?
    println("{}", parsed["model"].asStr().unwrapOr(""))
    Ok(())
}
```

Enable `preserveOrder` on `json` (`vertex add json -F preserveOrder`) to keep object keys in insertion order using [`indexmap`](/packages/indexmap).

## Reference

- [`serial`](/packages/serial): `Serialize`, `Deserialize`, `Serializer`, `Deserializer` and `@derive`
- [`json`](/packages/json): `fromStr`, `fromReader`, `toString`, `toStringPretty`, `Value` and `RawValue`
- [`indexmap`](/packages/indexmap): insertion-order-preserving `IndexMap<K, V>` and `IndexSet<T>`
