// The home page's programs. Their code and output come from
// examples/showcase/, built and run by scripts/check-examples.mjs.
import programs from './examples/showcase.json'

type Program = { name: string; title: string; code: string; output: string; run: boolean }

const byName = new Map((programs as Program[]).map((p) => [p.name, p]))

function program(name: string): Program {
  const p = byName.get(name)
  if (!p) throw new Error(`examples/showcase/${name}.vs is missing: run scripts/check-examples.mjs`)
  return p
}

export type Showcase = {
  label: string
  file: string
  title: string
  code: string
  /** The terminal: commands and what they print. */
  session: { command: string; output: string }[]
  docs: string
}

const run = (name: string, label: string, docs: string): Showcase => {
  const p = program(name)
  return {
    label,
    file: `${name}.vs`,
    title: p.title,
    code: p.code,
    session: [{ command: `vertex run ${name}.vs`, output: p.output }],
    docs,
  }
}

export const showcase: Showcase[] = [
  run('raytrace', 'GPU kernel', '/docs/gpu'),
  run('attention', 'Tensors', '/docs/tensor'),
  {
    // A server doesn't exit, so the checker only builds it. This session was
    // recorded against the built program with curl (December 2026).
    label: 'HTTP API',
    file: 'shortener.vs',
    title: program('shortener').title,
    code: program('shortener').code,
    session: [
      { command: 'vertex run shortener.vs &', output: 'listening on http://localhost:8080' },
      { command: 'curl -d https://vertex-language.github.io/docs localhost:8080/links', output: 'http://localhost:8080/1000' },
      { command: 'curl -i localhost:8080/1000', output: 'HTTP/1.1 302 Found\nlocation: https://vertex-language.github.io/docs' },
      { command: 'curl -d ftp://example.com localhost:8080/links', output: 'send an https URL' },
    ],
    docs: '/docs/http',
  },
  run('live', 'WebSockets', '/docs/websocket'),
  run('parallel', 'Threads', '/docs/threads'),
  run('release', 'Post-quantum', '/docs/crypto'),
  run('desktop', 'Desktop app', '/docs/window'),
]

// What vsc reports for three wrong programs, verbatim (website/diagnostics/).
export const diagnostics = [
  {
    label: 'Use after move',
    file: 'moved.vs',
    lead: 'A value has one owner. Once it moves, the old name is gone, and the compiler says where.',
    code: `package main

func publish(report: String) {
    println("sent {} bytes", report.len())
}

func main() {
    let report = String.from("q3 numbers")
    publish(report)
    println("{report}")
}`,
    command: 'vertex build',
    output: `error[E0382]: borrow of moved value: \`report\`
  --> moved.vs:10:15
   |
10 |     println("{report}")
   |               ^^^^^^
   |
   = note: value used here after move`,
    docs: '/docs/ownership',
  },
  {
    label: 'Share across threads',
    file: 'send.vs',
    lead: 'Only values that are safe to send can cross to another thread. An Rc is not, so this never builds.',
    code: `package main

import "thread"
import { Rc } from "rc"

func main() {
    let cache = Rc.new(vec[1, 2, 3])
    let copy = cache.clone()
    let worker = thread.spawn(func() { copy.len() })
    println("{}", worker.join().unwrap() + cache.len())
}`,
    command: 'vertex build',
    output: `error[E0277]: the trait bound \`alloc.rc.Rc<alloc.vec.Vec<{integer}>>: core.marker.Send\` is not satisfied
 --> send.vs:9:18
  |
9 |     let worker = thread.spawn(func() { copy.len() })
  |                  ^^^^^^^^^^^^ the trait \`core.marker.Send\` is not implemented for \`alloc.rc.Rc<alloc.vec.Vec<{integer}>>\``,
    docs: '/docs/threads',
  },
  {
    label: 'GPU race',
    file: 'histogram.vs',
    lead: 'Every thread adds to a shared bin with a plain +=. Run normally, it prints [1, 1, 1, 1] instead of [2, 2, 1, 3]. With --gpu-check, the launch fails at the racing line.',
    code: `package main

import "gpu"

kernel func histogram(pixels: &[uint32], bins: &mut [uint32]) {
    let i = gpu.index()
    if i < pixels.len() {
        bins[pixels[i] as uint] += 1
    }
}

func main() {
    let pixels: Vec<uint32> = vec[0, 1, 1, 3, 3, 3, 2, 0]
    var bins: Vec<uint32> = vec[0; 4]
    let err = histogram.launchBlocking(pixels.len(), (&pixels, &mut bins))
    if err != nil {
        println("error: {err}")
        return
    }
    println("{:?}", bins)
}`,
    command: 'vertex run --gpu-check histogram.vs',
    output: `error: kernel \`histogram\` panicked at histogram.vs:8:9 (thread (2, 0, 0)): data race detected on GPU memory read (--gpu-check)`,
    docs: '/docs/gpu',
  },
]
