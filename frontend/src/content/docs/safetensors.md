# Safetensors

Read, validate and write `.safetensors` files and sharded checkpoints with zero-copy memory mapping and no GPU runtime dependencies.

## Add the package

```bash
vertex add safetensors
```

## Open single or sharded checkpoints

`Checkpoint.openBlocking` opens a single `.safetensors` file, a `model.safetensors.index.json`, or a directory containing either, using zero-copy `std/fs.Mmap` by default:

```vertex
import "safetensors"
import { Checkpoint } from "safetensors"

func inspect(path: &string) -> safetensors.Result<()> {
    let ckpt = Checkpoint.openBlocking(path)?
    println("loaded {} tensors across {} shard(s)", ckpt.len(), ckpt.shardCount())

    let emb = ckpt.tensor("model.embed_tokens.weight")?
    println("{} {:?} ({} bytes)", emb.dtype().asStr(), emb.shape(), emb.nbytes())
    Ok(())
}
```

## Buffers, streaming and writing

- `SafeTensors.deserialize(bytes)` parses and strictly validates headers, dtypes, shapes and byte offsets on any `&[uint8]` slice.
- `LazyFile` reads selected tensors with `pread` without mapping the whole file (works even with `--no-default-features` / without `mmap`).
- `serializeToFileBlocking` writes 8-byte aligned single files, and `serializeShardedToDirBlocking` splits large checkpoints into shards with an automatic `model.safetensors.index.json`.

## Reference

- [`safetensors`](/packages/safetensors): `SafeTensors`, `MmapFile`, `LazyFile`, `Checkpoint`, `TensorView` and `DType`
