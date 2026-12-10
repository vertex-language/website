import { Link } from 'react-router-dom'
import { BookShell } from './Docs'
import { CodeBlock } from '../components/CodeBlock'
import { ArrowRight } from '../components/Icons'
import { usePageTitle } from '../lib/usePageTitle'
import './Docs.css'
import './DocsOverview.css'
import './Obsidian.css'

const hello = `module @hello
target aarch64-macos

const @MSG: [17 x i8] = "Hello, Obsidian!\\0", align=1
extern cc(c) fn @puts(%p0: ptr) -> i32

export fn @main() -> i32 {
entry:
    %v0 = ptr.sym @MSG
    %v1 = call @puts(%v0) -> i32
    %v2 = i32.const 0
    ret %v2
}`

const library = `use obsidian::ir::{self, Function, Module, Target, Type};
use obsidian::opt::OptLevel;

let mut module = Module::new("demo", Target::aarch64_macos());

let mut func = Function::export("add_one", &[Type::I64], &[Type::I64]);
let [x] = func.params();
let one = func.i64_const(1);
let sum = func.add(Type::I64, x, one);
func.ret(&[sum]);

module.add_function(func);
ir::verify_module(&module).expect("valid Obsidian IR");

let object = obsidian::compile_module_to_object_opt(&mut module, OptLevel::Default);`

const facts = [
  { value: '130', label: 'IR instructions, all lowered on x86-64 and AArch64' },
  { value: '8', label: 'CPU targets across macOS, Linux and Windows' },
  { value: '2', label: 'GPU families: Apple (Metal) and NVIDIA (PTX)' },
  { value: '0', label: 'external dependencies, and no system linker' },
]

const concepts = [
  { title: 'The IR', text: 'SSA with block parameters, ten types, and a text format that round-trips.', to: '/obsidian/ir' },
  { title: 'Use the library', text: 'Build IR from Rust and compile it inside your own compiler.', to: '/obsidian/library' },
  { title: 'Run code in memory', text: 'Compile and call functions in the same process.', to: '/obsidian/jit' },
  { title: 'Objects and linking', text: 'Object files, archives, executables and shared libraries.', to: '/obsidian/linking' },
  { title: 'GPU kernels', text: 'Compute kernels for Apple GPUs and NVIDIA GPUs.', to: '/obsidian/gpu' },
  { title: 'Targets', text: 'Every CPU, operating system and GPU, and how to cross-compile.', to: '/obsidian/targets' },
]

const stages = [
  ['ir', 'SSA IR, verifier, parser and bitcode'],
  ['opt', 'Optimization passes and LTO'],
  ['abi', 'Calling conventions'],
  ['regalloc', 'Register allocation'],
  ['codegen', 'Instruction selection, per target'],
  ['isa', 'Instruction encoding, per target'],
  ['obj', 'ELF, Mach-O, PE/COFF, Wasm, Metal, archives, DWARF'],
  ['ld · jit', 'Executables and shared libraries, or in-memory code'],
]

const levels = [
  ['-O0', 'The fastest builds'],
  ['-O1', 'Quick cleanup'],
  ['-O2', 'Release builds'],
  ['-O3', 'The fastest code'],
  ['-Os', 'Smaller code'],
  ['-Oz', 'The smallest code'],
]

export function ObsidianHome() {
  usePageTitle('Obsidian')
  return (
    <BookShell book="obsidian" tab="Overview">
      <main id="main" className="docs-main">
        <div className="overview">
          <div className="obs-banner" role="img" aria-label="">
            <span className="obs-banner-eyebrow">The backend for Vertex</span>
            <span className="obs-banner-title">Obsidian</span>
            <span className="obs-banner-text">From IR to executable, with nothing else to install.</span>
          </div>
          <h1 className="docs-title visually-hidden">Obsidian</h1>
          <p className="docs-lead obs-lead">
            Obsidian takes SSA IR, optimizes it, and turns it into native objects, executables and libraries for
            macOS, Linux and Windows. It brings its own instruction encoders, object writers and linker, so there's
            nothing else to install. It's written in Rust with no external dependencies, and any compiler can use
            it.
          </p>

          <div className="quickstart">
            <div className="quickstart-copy">
              <h2 className="quickstart-title">Quickstart</h2>
              <p className="quickstart-text">
                Build Obsidian, write a program in its IR, and link it into a native executable.
              </p>
              <div className="quickstart-actions">
                <Link className="btn btn-primary btn-sm" to="/obsidian/quickstart">
                  Get started
                </Link>
                <a className="btn btn-secondary btn-sm" href="https://github.com/vertex-language/obsidian">
                  View on GitHub
                </a>
              </div>
            </div>
            <div className="quickstart-code">
              <CodeBlock code={hello} lang="obs" title="hello.obs" />
              <CodeBlock code={'obsidian build hello.obs -O2 --dynamic -o app\n./app'} lang="bash" />
            </div>
          </div>

          <div className="obs-facts">
            {facts.map((f) => (
              <div key={f.label} className="obs-fact">
                <span className="obs-fact-value">{f.value}</span>
                <span className="obs-fact-label">{f.label}</span>
              </div>
            ))}
          </div>

          <h2 className="overview-heading">Guides</h2>
          <div className="cards cards-3">
            {concepts.map((c) => (
              <Link key={c.title} to={c.to} className="card">
                <h3 className="card-title">{c.title}</h3>
                <p className="card-text">{c.text}</p>
                <span className="card-link">
                  Read more <ArrowRight width={14} height={14} />
                </span>
              </Link>
            ))}
          </div>

          <h2 className="overview-heading">Use it from Rust</h2>
          <p className="obs-text">
            The <code className="inline-code">obsidian</code> crate re-exports every stage with one API. Build a
            module, verify it, optimize it and write an object file:
          </p>
          <CodeBlock code={library} lang="rust" title="main.rs" />

          <h2 className="overview-heading">How it works</h2>
          <p className="obs-text">
            Each stage is its own crate. Everything except the JIT and the command-line tool is{' '}
            <code className="inline-code">#![no_std]</code>, so the backend can be embedded anywhere.
          </p>
          <ol className="obs-pipeline">
            {stages.map(([name, text]) => (
              <li key={name}>
                <code>{name}</code>
                <span>{text}</span>
              </li>
            ))}
          </ol>
          <p className="obs-text">
            <Link to="/obsidian/architecture">Read about the architecture</Link>
          </p>

          <h2 className="overview-heading">Optimize</h2>
          <div className="obs-levels">
            {levels.map(([flag, text]) => (
              <div key={flag} className="obs-level">
                <code>{flag}</code>
                <span>{text}</span>
              </div>
            ))}
          </div>
          <p className="obs-text">
            Scalar replacement, <code className="inline-code">mem2reg</code>, constant propagation, common
            subexpression elimination, loop-invariant code motion, inlining, tail calls and whole-program LTO.
            Functions can override their level with <code className="inline-code">opt(size)</code> and friends.
          </p>

          <h2 className="overview-heading">Targets</h2>
          <div className="table-wrap">
            <table className="obs-table">
              <thead>
                <tr>
                  <th>Target</th>
                  <th>Architecture</th>
                  <th>Output</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['aarch64-macos', 'AArch64', 'Mach-O'],
                  ['x86_64-macos', 'x86-64', 'Mach-O'],
                  ['x86_64-linux', 'x86-64', 'ELF'],
                  ['aarch64-linux', 'AArch64', 'ELF'],
                  ['x86_64-windows', 'x86-64', 'PE/COFF'],
                  ['aarch64-windows', 'AArch64', 'PE/COFF'],
                  ['systemz-linux', 'SystemZ (s390x)', 'ELF, big-endian'],
                  ['m68k-bare', 'Motorola 68000', 'ELF32, big-endian'],
                  ['air64-macos13 … 26', 'Apple GPU', '.metallib'],
                  ['nvptx64-sm70 … 120', 'NVIDIA GPU', '.ptx'],
                ].map(([t, a, o]) => (
                  <tr key={t}>
                    <td>
                      <code className="inline-code">{t}</code>
                    </td>
                    <td>{a}</td>
                    <td>{o}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </BookShell>
  )
}
