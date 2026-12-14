import { useState } from 'react'
import { Link } from 'react-router-dom'
import { snippets } from '../content/snippets'
import { CodeBlock, CopyButton, Highlighted } from '../components/CodeBlock'
import {
  ArrowRight,
  ArrowUpRight,
  IconConcurrency,
  IconErrors,
  IconNative,
  IconOwnership,
  IconPackages,
  IconTraits,
} from '../components/Icons'
import { GITHUB } from '../components/Header'
import { usePageTitle } from '../lib/usePageTitle'
import './Home.css'

const examples = [
  {
    label: 'Tasks',
    file: 'tasks.vs',
    code: snippets.hero,
    output: '[ ] write the guide\n[ ] ship the compiler',
  },
  {
    label: 'HTTP server',
    file: 'server.vs',
    code: snippets.http,
    output: 'listening on http://localhost:8080',
  },
  {
    label: 'GPU',
    file: 'saxpy.vs',
    code: snippets.saxpy,
    output: '4',
  },
  {
    label: 'Async',
    file: 'brew.vs',
    code: snippets.async,
    output: 'tea and coffee in 300ms',
  },
  {
    label: 'Errors',
    file: 'port.vs',
    code: snippets.errors,
    output: 'listening on 8080\nfalling back to 80',
  },
  {
    label: 'Ownership',
    file: 'borrow.vs',
    code: snippets.ownership,
    output: 'hello!\nconsumed hello!',
  },
]

const concepts = [
  {
    icon: IconOwnership,
    title: 'Ownership and borrowing',
    text: 'Every value has one owner, and the compiler checks every borrow. No garbage collector, no use after free.',
    to: '/docs/ownership',
  },
  {
    icon: IconErrors,
    title: 'Errors as values',
    text: 'Functions that can fail return a Result, and ? passes the error up. No exceptions to forget.',
    to: '/docs/errors',
  },
  {
    icon: IconTraits,
    title: 'Traits and generics',
    text: 'Describe shared behavior once. Generics are specialized at compile time, so they cost nothing at run time.',
    to: '/docs/traits',
  },
  {
    icon: IconConcurrency,
    title: 'Threads and async',
    text: 'Spawn threads or write async code. Either way, the compiler rules out data races.',
    to: '/docs/async',
  },
  {
    icon: IconPackages,
    title: 'Packages and modules',
    text: 'A folder is a package and a vs.mod makes a module. Imports are string paths, as in TypeScript.',
    to: '/docs/packages',
  },
  {
    icon: IconNative,
    title: 'Native by default',
    text: 'One compiler builds native programs for macOS, Linux, Windows and Android, and calls C directly.',
    to: '/docs/c',
  },
]

const modules = [
  { name: 'http', kind: 'Official module', text: 'HTTP/1.1 clients and servers, with HTTPS', to: '/packages/http', tone: 'a' },
  { name: 'tls', kind: 'Official module', text: 'TLS 1.3 with post-quantum key exchange', to: '/packages/tls', tone: 'b' },
  { name: 'crypto', kind: 'Official module', text: 'Hashes, ciphers, signatures, post-quantum keys and X.509', to: '/packages/crypto', tone: 'c' },
  { name: 'websocket', kind: 'Official module', text: 'WebSocket clients and servers on top of http', to: '/packages/websocket', tone: 'd' },
  { name: 'tensor', kind: 'Official module', text: 'N-dimensional arrays on the GPU or the CPU', to: '/packages/tensor', tone: 'b' },
  { name: 'window', kind: 'Official module', text: 'Windows, input, the clipboard and native dialogs', to: '/packages/window', tone: 'a' },
  { name: 'url', kind: 'Official module', text: 'URLs, parsed the way browsers parse them', to: '/packages/url', tone: 'd' },
  { name: 'std', kind: 'Standard library', text: 'Files, threads, channels, async, networking and the GPU', to: '/packages', tone: 'c' },
]

const commands = [
  ['vertex new hello', 'Create a module with a program ready to run'],
  ['vertex run', 'Build and run, in one step'],
  ['vertex test', 'Build every @test function and run them'],
  ['vertex add http --git …', 'Add a dependency and pin it in vs.sum'],
  ['vertex build --release', 'Build optimized native programs'],
]

const installCommands = [
  { system: 'macOS and Linux', prompt: '$ ', command: 'curl -fsSL https://vertex-language.github.io/install.sh | sh' },
  { system: 'Windows', prompt: 'PS> ', command: 'irm https://vertex-language.github.io/install.ps1 | iex' },
]

export function Home() {
  usePageTitle()
  const [active, setActive] = useState(0)
  const ex = examples[active]
  const [system, setSystem] = useState(() =>
    typeof navigator !== 'undefined' && /Windows/.test(navigator.userAgent) ? 1 : 0,
  )
  const install = installCommands[system]

  return (
    <main id="main" className="home">
      <section className="hero container">
        <h1 className="hero-title">A language for AI, cloud, systems and apps</h1>
        <p className="hero-lead">
          Vertex compiles to fast, native code and checks every move and borrow, so programs are memory
          safe and free of data races before they ever run.
        </p>
        <div className="hero-actions">
          <Link className="btn btn-primary" to="/docs/quickstart">
            Get started
          </Link>
          <Link className="btn btn-secondary" to="/learn">
            Learn the language
          </Link>
        </div>
      </section>

      <section className="container" aria-label="Examples">
        <div className="chips" role="tablist" aria-label="Examples">
          {examples.map((e, i) => (
            <button
              key={e.label}
              type="button"
              role="tab"
              aria-selected={i === active}
              className={`chip ${i === active ? 'chip-active' : ''}`}
              onClick={() => setActive(i)}
            >
              {e.label}
            </button>
          ))}
        </div>
        <div className="showcase">
          <div className="window" role="tabpanel" aria-label={ex.label}>
            <div className="window-bar">
              <span className="window-dots" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <span className="window-file">{ex.file}</span>
              <CopyButton text={ex.code} />
            </div>
            <pre className="window-code">
              <code>
                <Highlighted code={ex.code} lang="vertex" />
              </code>
            </pre>
            <div className="window-output">
              <span className="tok-prompt">$ </span>vertex run {ex.file}
              {'\n'}
              <span className="window-output-text">{ex.output}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="install container" aria-label="Install">
        <div className="install-row">
          <span className="install-systems" role="tablist" aria-label="Operating system">
            {installCommands.map((c, i) => (
              <button
                key={c.system}
                type="button"
                role="tab"
                aria-selected={i === system}
                className={`install-system ${i === system ? 'install-system-active' : ''}`}
                onClick={() => setSystem(i)}
              >
                {c.system}
              </button>
            ))}
          </span>
          <code className="install-command">
            <span className="tok-prompt">{install.prompt}</span>
            {install.command}
          </code>
          <CopyButton text={install.command} label="Copy install command" />
        </div>
      </section>

      <section className="section container">
        <div className="section-head">
          <h2 className="section-title">Key concepts</h2>
          <Link className="section-link" to="/docs/concepts">
            Read the docs <ArrowRight />
          </Link>
        </div>
        <div className="tiles">
          {concepts.map((c) => (
            <Link key={c.title} to={c.to} className="tile">
              <c.icon width={22} height={22} />
              <div>
                <h3 className="tile-title">{c.title}</h3>
                <p className="tile-text">{c.text}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="section container">
        <div className="feature">
          <div className="feature-copy">
            <h2 className="feature-title">HTTP and HTTPS, written in Vertex</h2>
            <p className="feature-text">
              The official http module serves and fetches over HTTP and HTTPS. It runs on the standard
              library's async runtime, and its TLS uses post-quantum key exchange by default, with no C
              libraries underneath.
            </p>
            <Link className="btn btn-primary" to="/docs/http">
              Explore HTTP <ArrowRight />
            </Link>
          </div>
          <div className="feature-visual tone-a">
            <CodeBlock code={snippets.http} lang="vertex" title="server.vs" className="feature-code" />
          </div>
        </div>
        <div className="feature feature-reverse">
          <div className="feature-copy">
            <h2 className="feature-title">GPU kernels in the same language</h2>
            <p className="feature-text">
              A kernel func runs on the GPU, beside the code that launches it, and the compiler checks
              both. Kernels run on Metal on a Mac and on NVIDIA GPUs on Linux, and fall back to the CPU
              anywhere else, with nothing extra to install.
            </p>
            <Link className="btn btn-primary" to="/docs/gpu">
              Run code on the GPU <ArrowRight />
            </Link>
          </div>
          <div className="feature-visual tone-c">
            <CodeBlock code={snippets.saxpy} lang="vertex" title="saxpy.vs" className="feature-code" />
          </div>
        </div>
        <div className="feature">
          <div className="feature-copy">
            <h2 className="feature-title">A folder is a package</h2>
            <p className="feature-text">
              Every .vs file in a folder belongs to its package, with no list of files to keep. A vs.mod
              makes a module, and vertex add fetches dependencies straight from git.
            </p>
            <Link className="btn btn-primary" to="/docs/packages">
              Learn about packages <ArrowRight />
            </Link>
          </div>
          <div className="feature-visual tone-b">
            <div className="feature-stack">
              <CodeBlock
                code={'geo/\n├── vs.mod\n├── main.vs\n└── geometry/\n    └── geometry.vs'}
                title="geo"
                className="feature-code"
              />
              <CodeBlock code={snippets.packageMain} lang="vertex" title="main.vs" className="feature-code" />
            </div>
          </div>
        </div>
      </section>

      <section className="section container">
        <div className="section-head">
          <h2 className="section-title">Packages</h2>
          <Link className="section-link" to="/packages">
            View all <ArrowRight />
          </Link>
        </div>
        <div className="list-grid">
          {modules.map((m) => (
            <Link key={m.name} to={m.to} className="list-item">
              <span className={`list-thumb tone-${m.tone}`}>
                <code>{m.name}</code>
              </span>
              <span>
                <span className="list-title">{m.text}</span>
                <span className="list-meta">
                  <span>{m.kind}</span>
                  <code>{m.name}</code>
                </span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="section container">
        <div className="cli">
          <div className="cli-copy">
            <h2 className="section-title">One command for everything</h2>
            <p className="cli-text">
              vertex creates modules, builds them, runs them, tests them and manages their dependencies. It
              calls the compiler for you, and the compiler links programs itself, so there's no separate
              build system or C toolchain to set up.
            </p>
            <Link className="section-link" to="/docs/cli">
              Explore the vertex command <ArrowRight />
            </Link>
          </div>
          <table className="cli-table">
            <thead>
              <tr>
                <th>Command</th>
                <th>What it does</th>
              </tr>
            </thead>
            <tbody>
              {commands.map(([c, what]) => (
                <tr key={c}>
                  <td>
                    <code>{c}</code>
                  </td>
                  <td>{what}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="container">
        <div className="cta">
          <h2 className="cta-title">Start building with Vertex</h2>
          <div className="hero-actions">
            <Link className="btn btn-primary" to="/docs/quickstart">
              Get started
            </Link>
            <a className="btn btn-secondary" href={GITHUB} target="_blank" rel="noreferrer">
              View on GitHub <ArrowUpRight />
            </a>
          </div>
        </div>
      </section>
    </main>
  )
}
