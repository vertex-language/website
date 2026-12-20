# Language models

Run language models on your own machine, on the GPU or the CPU.

`llm` fetches a model by name, chats with it, and streams the reply. It runs on Metal, CUDA, AMD HIP or the CPU.

```bash
vertex add llm
```

## Ask a question

```vertex
package main

import "llm"

func main() raises llm.Error {
    // Downloads 1.2 GB the first time.
    let model = llm.openBlocking("qwen3:0.6b")?
    let reply = model.generateBlocking("Why is the sky blue?")?
    println("{}", reply.text())
}
```

Run it with `vertex run --release`. The model is kept in `$HF_HUB_CACHE`, so it downloads once.

## Stream a chat

A chat remembers what was said, and each new message reads only what's new.

```vertex
package main

import "llm"
import { Event, GenerateOptions } from "llm"

func main() raises llm.Error {
    let model = llm.openBlocking("qwen3:0.6b")?
    var chat = model.newChat()?.withSystem("Answer in one sentence.")
    let opts = GenerateOptions.new().withTemperature(0.6).withMaxTokens(500)

    var stream = chat.sendStreamWithBlocking("What is a tide?", &opts)?
    while let Some(event) = stream.nextBlocking()? {
        match event {
            Event.Thinking(t) => eprint("{t}")
            Event.Text(t) => print("{t}")
            Event.Done(usage, _) => eprintln("\n{:.1} tokens/s", usage.tokensPerSec())
        }
    }
}
```

`withSeed` or `withTemperature(0.0)` makes a reply repeatable. A context holds 8,192 tokens unless `LoadOptions.withContextLen` says otherwise.

## Pick a model

`open` takes a short name, a file on the Hugging Face Hub such as `hf://org/repo/model.gguf`, or a file on disk such as `./model.gguf`. `llm.models()` lists the short names.

Today it runs Qwen3 models in one GGUF file, with `BF16`, `F16` or `F32` weights. Mixture-of-experts models and quantized files such as `Q4_K_M` don't work yet.

## The parts underneath

Each part is a module of its own:

| Module | What it does |
| :--- | :--- |
| [`nn`](/packages/nn) | Model layers, and loading their weights from `.safetensors` and `.gguf` files |
| [`tokenizer`](/packages/tokenizer) | Turns text into tokens and back, from `tokenizer.json`, GGUF or Tiktoken files |
| [`jinja`](/packages/jinja) | Templates, including the chat templates that come with models |
| [`gguf`](/packages/gguf) | Reads and writes GGUF files, and memory-maps their weights |
| [`tensor`](/docs/tensor) | The arrays it all runs on |

See [`llm`](/packages/llm) for every function and type.
