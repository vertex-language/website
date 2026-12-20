import { useState } from 'react'
import { Link } from 'react-router-dom'
import { diagnostics, showcase } from '../content/showcase'
import { release } from '../content/release'
import { CopyButton, Highlighted } from '../components/CodeBlock'
import {
  ArrowUpRight,
  CheckIcon,
  IconGlobe,
  IconNative,
  IconPulse,
  IconShield,
  IconTensor,
  IconWindow,
} from '../components/Icons'
import { GITHUB } from '../components/Header'
import { usePageTitle } from '../lib/usePageTitle'
import './Home.css'

/* The toolchain, shown the way a platform shows its models: dark cards with specs. */
const toolchain = [
  {
    name: 'vertex',
    kind: 'The command',
    image: '/img/milkyway.jpg',
    specs: ['new, build, run, test, add, sync, tree', 'Apple Pkl vs.mod with features & patches', 'Pinned in vs.sum'],
    note: 'One tool for every project',
    to: '/docs/cli',
  },
  {
    name: 'vsc',
    kind: 'The compiler',
    image: '/img/nebula.jpg',
    specs: ['Checks every type, move and borrow', 'Hygienic & procedural macros', 'Links native programs itself'],
    note: 'macOS, Linux, Windows, Android',
    to: '/docs/concepts',
  },
  {
    name: 'gpu',
    kind: 'Kernels',
    image: '/img/stars.jpg',
    specs: ['Metal on Apple GPUs', 'CUDA and AMD HIP on Linux', 'CPU fallback everywhere else'],
    note: '--gpu\u2011check finds races',
    to: '/docs/gpu',
  },
  {
    name: 'Obsidian',
    kind: 'The backend',
    image: '/img/night.jpg',
    specs: ['x86-64, AArch64, PTX, AIR and AMDGPU', 'Objects, linking and a JIT', 'Written in Rust, usable from Rust'],
    note: 'Its own code generator and linker',
    to: '/obsidian',
  },
]

const guides = [
  {
    title: 'Quickstart',
    text: 'Install Vertex and run your first program in a couple of minutes.',
    link: 'Read the quickstart',
    to: '/docs/quickstart',
  },
  {
    title: 'Language tour',
    text: 'Values, ownership, traits, errors and async, one short page at a time.',
    link: 'Take the tour',
    to: '/learn',
  },
  {
    title: 'Package reference',
    text: 'Every function and type in the standard library and the official modules.',
    link: 'Browse packages',
    to: '/packages',
  },
]

const platform = [
  {
    title: 'Servers and APIs',
    text: 'HTTP, HTTPS and WebSockets on a thread-per-core server, with TLS 1.3 and post-quantum key exchange written in Vertex.',
    image: '/img/glacier.jpg',
    file: 'server.vs',
    code: `async func app(req: Request) -> Response {
    match req.path() {
        "/" => Response.fromText("hello")
        "/live" => websocket.upgrade(&req, room)
        _ => Response.notFound()
    }
}`,
  },
  {
    title: 'Kernels and tensors',
    text: 'Write kernels beside the code that launches them, or work in tensors. Both run on Metal, CUDA, AMD HIP or the CPU.',
    image: '/img/lilac.jpg',
    file: 'kernel.vs',
    code: `kernel func scale(k: float32, xs: &mut [float32]) {
    let i = gpu.index()
    if i < xs.len() {
        xs[i] *= k
    }
}`,
  },
  {
    title: 'Native binaries',
    text: 'vertex build --release makes one native binary per target, linked by the compiler. No runtime to install beside it.',
    image: '/img/halo.jpg',
    file: 'Terminal',
    code: `$ vertex build --release
$ ls -lh target/release/shortener
-rwxr-xr-x  603K  target/release/shortener
$ file target/release/shortener
Mach-O 64-bit executable arm64`,
  },
]

const useCases = [
  { icon: IconTensor, title: 'AI and tensors', text: 'GPU tensors, zero-copy .safetensors checkpoints, and Hugging Face Hub downloads.', to: '/docs/tensor', image: '/img/iris.jpg' },
  { icon: IconNative, title: 'GPU compute', text: 'Kernels with group memory, subgroups and generics on Metal, CUDA and AMD HIP.', to: '/docs/gpu-kernels', image: '/img/violet.jpg' },
  { icon: IconGlobe, title: 'Cloud services', text: 'APIs and proxies on a thread-per-core HTTP server that speaks TLS 1.3.', to: '/docs/http', image: '/img/mist.jpg' },
  { icon: IconPulse, title: 'Real-time apps', text: 'WebSocket routes with keepalive pings, message limits and a socket-free test harness.', to: '/docs/websocket', image: '/img/lagoon.jpg' },
  { icon: IconShield, title: 'Security', text: 'Hashes, AEADs, signatures and ML-KEM and ML-DSA, with secrets zeroed on drop.', to: '/docs/crypto', image: '/img/dawn.jpg' },
  { icon: IconWindow, title: 'Desktop apps', text: 'Native windows, input, the clipboard and dialogs, with events as an async stream.', to: '/docs/window', image: '/img/halo.jpg' },
]

const production = [
  {
    title: 'Safety',
    items: [
      'Ownership and borrowing checked at compile time',
      'No data races between threads',
      'No null, and every error shows in the signature',
      'Kernels checked for GPU races with --gpu\u2011check',
      'Secrets zeroed when they go out of scope',
    ],
  },
  {
    title: 'Performance',
    items: [
      'Native code from its own backend, Obsidian',
      'Generics specialized, with no boxing by default',
      'Async on kqueue and io_uring',
      'SIMD vectors and float16 and bfloat16',
    ],
  },
  {
    title: 'Tooling',
    items: [
      'One command to build, run, test, sync and add packages',
      'Apple Pkl vs.mod with features, targets and vs.sum locks',
      'Declarative macro items and procedural @derive macros',
      'VS Code extension for .vs, vs.mod and vs.sum',
    ],
  },
]

function Session({ session }: { session: { command: string; output: string }[] }) {
  return (
    <pre className="terminal-body">
      {session.map((s, i) => (
        <span key={i} className="terminal-step">
          <span className="tok-prompt">$ </span>
          <span className="terminal-command">{s.command}</span>
          {'\n'}
          <span className="terminal-output">{s.output}</span>
          {'\n'}
        </span>
      ))}
    </pre>
  )
}

function Tabs({ items, active, onChange, label }: { items: string[]; active: number; onChange: (i: number) => void; label: string }) {
  return (
    <div className="pill-tabs" role="tablist" aria-label={label}>
      {items.map((item, i) => (
        <button
          key={item}
          type="button"
          role="tab"
          aria-selected={i === active}
          className={`pill-tab ${i === active ? 'pill-tab-active' : ''}`}
          onClick={() => onChange(i)}
        >
          {item}
        </button>
      ))}
    </div>
  )
}

function SectionHead({ title, text, children }: { title: string; text?: string; children?: React.ReactNode }) {
  return (
    <div className="section-head">
      <h2 className="text-h2">{title}</h2>
      {text && <p className="section-text">{text}</p>}
      {children && <div className="actions">{children}</div>}
    </div>
  )
}

export function Home() {
  usePageTitle()
  const [active, setActive] = useState(0)
  const [diag, setDiag] = useState(0)
  const ex = showcase[active]
  const d = diagnostics[diag]

  return (
    <main id="main" className="home">
      <section className="hero container">
        <h1 className="text-h1 hero-title">Write fast, reliable software in one language</h1>
        <p className="hero-lead">
          Write your API, your command-line tools, your desktop app and your AI workloads in the same language.
          Vertex compiles all of it to native code that starts instantly and runs on macOS, Linux and Windows.
        </p>
        <div className="actions">
          <Link className="btn btn-primary" to="/download">
            Download Vertex
          </Link>
          <Link className="btn btn-secondary" to="/docs/quickstart">
            Read the quickstart
          </Link>
        </div>
      </section>

      {/* The opening: the product itself, on a wallpaper, instead of a logo wall. */}
      <section className="container" aria-label="Programs written in Vertex">
        <div className="stage">
          <Tabs items={showcase.map((s) => s.label)} active={active} onChange={setActive} label="Programs" />
          <div className="app" role="tabpanel" aria-label={ex.title}>
            <div className="app-editor">
              <div className="app-bar">
                <span className="app-dots" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
                <span className="app-file">{ex.file}</span>
                <CopyButton text={ex.code} />
              </div>
              <pre className="app-code">
                <span className="app-gutter" aria-hidden="true">
                  {ex.code.split('\n').map((_, i) => (
                    <span key={i}>{i + 1}</span>
                  ))}
                </span>
                <code>
                  <Highlighted code={ex.code} lang="vertex" />
                </code>
              </pre>
            </div>
            <div className="app-terminal">
              <div className="app-bar app-bar-dark">
                <span className="app-file">Terminal</span>
              </div>
              <Session session={ex.session} />
              <Link className="app-terminal-link" to={ex.docs}>
                {ex.title} <ArrowUpRight />
              </Link>
            </div>
          </div>
        </div>
        <p className="stage-note">
          Every program here is built and run by the site&rsquo;s checks. The output is what it printed, on an Apple M1.
        </p>
      </section>

      <section className="section container">
        <SectionHead
          title="One toolchain, every platform"
          text="A compiler, a command, a GPU runtime and a backend, released together and installed with one line."
        />
        <div className="toolchain">
          {toolchain.map((t) => (
            <Link key={t.name} to={t.to} className="tool-card">
              <img src={t.image} alt="" loading="lazy" />
              <div className="tool-card-body">
                <p className="tool-card-kind">{t.kind}</p>
                <h3 className="text-h3">{t.name}</h3>
                <ul>
                  {t.specs.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
                <p className="tool-card-note">{t.note}</p>
                <span className="btn btn-on-dark btn-sm tool-card-more">
                  Learn more <ArrowUpRight />
                </span>
              </div>
            </Link>
          ))}
        </div>
        <p className="fineprint">
          Vertex {release.version} ships for macOS, Linux and Windows on x86-64 and Arm. See the{' '}
          <a href={release.notes} target="_blank" rel="noreferrer">
            release notes
          </a>{' '}
          and{' '}
          <a href={release.checksums} target="_blank" rel="noreferrer">
            checksums
          </a>
          .
        </p>
      </section>

      <section className="section container">
        <div className="section-head section-head-small">
          <h2 className="text-h3">Start building with Vertex</h2>
          <div className="actions">
            <Link className="btn btn-secondary" to="/download">
              Download
            </Link>
          </div>
        </div>
        <div className="guide-grid">
          {guides.map((g) => (
            <Link key={g.title} to={g.to} className="guide-card">
              <div>
                <h3 className="text-h4">{g.title}</h3>
                <p className="text-p2">{g.text}</p>
              </div>
              <span className="text-link">{g.link}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="section container">
        <SectionHead
          title="One language for the whole stack"
          text="The server, the kernel and the release build are the same language, checked by the same compiler."
        >
          <Link className="btn btn-secondary" to="/docs">
            Read the docs
          </Link>
          <Link className="btn btn-ghost" to="/packages">
            Browse packages <ArrowUpRight />
          </Link>
        </SectionHead>
        <div className="platform-grid">
          {platform.map((p) => (
            <div key={p.title} className="platform-item">
              <div className="platform-visual" style={{ backgroundImage: `url(${p.image})` }}>
                <div className="mini-window">
                  <div className="mini-window-bar">
                    <span className="app-dots" aria-hidden="true">
                      <i />
                      <i />
                      <i />
                    </span>
                    <span>{p.file}</span>
                  </div>
                  <pre>
                    <code>
                      <Highlighted code={p.code} lang={p.file === 'Terminal' ? 'bash' : 'vertex'} />
                    </code>
                  </pre>
                </div>
              </div>
              <h3 className="text-h4 platform-title">{p.title}</h3>
              <p className="platform-text">{p.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container">
        <div className="panel">
          <SectionHead title="The compiler checks it first" />
          <Tabs items={diagnostics.map((x) => x.label)} active={diag} onChange={setDiag} label="Checks" />
          <p className="panel-lead">{d.lead}</p>
          <div className="diag" role="tabpanel" aria-label={d.label}>
            <div className="diag-code">
              <div className="app-bar">
                <span className="app-file">{d.file}</span>
              </div>
              <pre className="app-code">
                <span className="app-gutter" aria-hidden="true">
                  {d.code.split('\n').map((_, i) => (
                    <span key={i}>{i + 1}</span>
                  ))}
                </span>
                <code>
                  <Highlighted code={d.code} lang="vertex" />
                </code>
              </pre>
            </div>
            <div className="diag-output">
              <div className="app-bar app-bar-dark">
                <span className="app-file">Terminal</span>
              </div>
              <pre className="terminal-body">
                <span className="tok-prompt">$ </span>
                <span className="terminal-command">{d.command}</span>
                {'\n'}
                <span className="terminal-error">{d.output}</span>
              </pre>
            </div>
          </div>
          <div className="actions panel-actions">
            <Link className="btn btn-primary" to={d.docs}>
              Learn how it works
            </Link>
          </div>
        </div>
      </section>

      <section className="section container">
        <SectionHead title="What people build with Vertex">
          <Link className="btn btn-primary" to="/download">
            Download
          </Link>
          <Link className="btn btn-secondary" to="/learn">
            Learn the language
          </Link>
        </SectionHead>
        <div className="case-grid">
          {useCases.map((c) => (
            <div key={c.title} className="case-card">
              <div className="case-visual" style={{ backgroundImage: `url(${c.image})` }}>
                <span className="case-icon">
                  <c.icon width={22} height={22} />
                </span>
              </div>
              <div className="case-body">
                <div>
                  <h3 className="text-h4">{c.title}</h3>
                  <p className="text-p2">{c.text}</p>
                </div>
                <Link className="btn btn-secondary btn-block" to={c.to}>
                  Read the guide
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="section container">
        <SectionHead title="Built for production">
          <Link className="btn btn-secondary" to="/docs/concepts">
            Key concepts
          </Link>
        </SectionHead>
        <div className="check-grid">
          {production.map((p) => (
            <div key={p.title} className="check-card">
              <h3 className="text-h4">{p.title}</h3>
              <ul className="check-list">
                {p.items.map((item) => (
                  <li key={item}>
                    <CheckIcon />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="section-flush">
        <div className="panel panel-wide">
          <div className="container">
            <SectionHead title="Get started" />
            <div className="start-grid">
              <div className="check-card start-card">
                <div>
                  <h3 className="text-h4">Install Vertex</h3>
                  <ul className="check-list">
                    <li>
                      <CheckIcon />
                      One line on macOS, Linux and Windows
                    </li>
                    <li>
                      <CheckIcon />
                      Checked against the release&rsquo;s SHA-256 sums
                    </li>
                    <li>
                      <CheckIcon />
                      Installs into one folder you can delete
                    </li>
                  </ul>
                </div>
                <Link className="btn btn-primary" to="/download">
                  Download
                </Link>
              </div>
              <div className="check-card start-card">
                <div>
                  <h3 className="text-h4">Build on your own</h3>
                  <ul className="check-list">
                    <li>
                      <CheckIcon />
                      Read the language tour
                    </li>
                    <li>
                      <CheckIcon />
                      Browse every package&rsquo;s API
                    </li>
                    <li>
                      <CheckIcon />
                      Open an issue or a pull request on GitHub
                    </li>
                  </ul>
                </div>
                <a className="btn btn-secondary" href={GITHUB} target="_blank" rel="noreferrer">
                  View on GitHub <ArrowUpRight />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}

