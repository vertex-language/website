# Hugging Face Hub

Find, download, verify and cache models, datasets and spaces from the Hugging Face Hub using standard `$HF_HUB_CACHE` and `HF_*` environment variables.

> Community client for the Hugging Face Hub in Vertex; not affiliated with Hugging Face.

## Add the package

```bash
vertex add hf
```

## Download files and filtered snapshots

Files stream directly to disk at constant memory, resume automatically if interrupted, are verified by SHA-256 or git blob SHA-1, and are deduplicated in `$HF_HUB_CACHE`:

```vertex
package main

import "hf"

async func main() -> Result<(), hf.Error> {
    let hub = hf.Client.new()
    let repo = hub.model("openai-community/gpt2")?

    let config = repo.downloadFile("config.json").await?
    println("config at {config}")

    let snap = repo.downloadSnapshot(&hf.SnapshotOptions.new()
        .withInclude(&["*.json", "*.safetensors", "tokenizer*"])
        .withExclude(&["onnx/*"])
    ).await?
    println("{} files at {}", snap.files().len(), snap.dir())
    Ok(())
}
```

Every network call also has a `…Blocking` counterpart, `planSnapshot` previews cached vs download bytes before pulling, `hf.Uri.parse("hf://...")` resolves Hub URIs directly, and `hf.Cache` inspects, verifies and prunes `$HF_HUB_CACHE` offline.

## Reference

- [`hf`](/packages/hf): `Client`, `Repo`, `SnapshotOptions`, `Uri` and `Cache`
