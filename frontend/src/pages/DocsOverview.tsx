import { Link } from 'react-router-dom'
import { DocsShell } from './Docs'
import { CodeBlock } from '../components/CodeBlock'
import { ArrowRight } from '../components/Icons'
import { snippets } from '../content/snippets'
import { usePageTitle } from '../lib/usePageTitle'
import './Docs.css'
import './DocsOverview.css'

const paths = [
  {
    title: 'Learn the language',
    text: 'Values, structs, enums, traits, errors and ownership, one page at a time, each with a program you can run.',
    link: 'Start the tour',
    to: '/docs/values',
  },
  {
    title: 'Read the grammar',
    text: 'The complete grammar of Vertex source files, production by production, with notes on how each reads.',
    link: 'Open the grammar',
    to: '/docs/grammar',
  },
  {
    title: 'Browse the API',
    text: 'Every package in the standard library and the official modules, with each function, type and method.',
    link: 'View packages',
    to: '/packages',
  },
]

const sections = [
  { title: 'Ownership and borrowing', text: 'One owner per value, checked borrows, no garbage collector.', to: '/docs/ownership' },
  { title: 'Handle errors', text: 'Return a Result and pass errors up with ?.', to: '/docs/errors' },
  { title: 'Async', text: 'Async functions, tasks and the built-in runtime.', to: '/docs/async' },
  { title: 'Packages and modules', text: 'Folders, vs.mod and string imports.', to: '/docs/packages' },
  { title: 'Standard library', text: 'What every program gets without asking.', to: '/docs/std' },
  { title: 'The vertex command', text: 'Create, build, run and test modules.', to: '/docs/cli' },
]

const libraries = [
  { title: 'HTTP', text: 'Serve and fetch HTTP, with HTTPS built in.', to: '/docs/http', name: 'http' },
  { title: 'TLS', text: 'TLS 1.3 clients and servers.', to: '/docs/tls', name: 'tls' },
  { title: 'Cryptography', text: 'Hash, sign and encrypt.', to: '/docs/crypto', name: 'crypto' },
]

export function DocsOverview() {
  usePageTitle('Docs')
  return (
    <DocsShell tab="Overview">
      <main id="main" className="docs-main">
        <div className="overview">
          <h1 className="docs-title">Vertex docs</h1>

          <div className="quickstart">
            <div className="quickstart-copy">
              <h2 className="quickstart-title">Quickstart</h2>
              <p className="quickstart-text">
                Install Vertex, write your first program, and run it in a few minutes.
              </p>
              <div className="quickstart-actions">
                <Link className="btn btn-primary btn-sm" to="/docs/quickstart">
                  Get started
                </Link>
                <Link className="btn btn-secondary btn-sm" to="/docs/install">
                  Install Vertex
                </Link>
              </div>
            </div>
            <div className="quickstart-code">
              <CodeBlock code={snippets.hello} lang="vertex" title="hello.vs" />
              <CodeBlock code="vertex run hello.vs" lang="bash" />
            </div>
          </div>

          <h2 className="overview-heading">Where to start</h2>
          <div className="cards cards-3">
            {paths.map((p) => (
              <Link key={p.title} to={p.to} className="card">
                <h3 className="card-title">{p.title}</h3>
                <p className="card-text">{p.text}</p>
                <span className="card-link">
                  {p.link} <ArrowRight width={14} height={14} />
                </span>
              </Link>
            ))}
          </div>

          <h2 className="overview-heading">Guides</h2>
          <div className="cards cards-3">
            {sections.map((s) => (
              <Link key={s.title} to={s.to} className="card">
                <h3 className="card-title">{s.title}</h3>
                <p className="card-text">{s.text}</p>
              </Link>
            ))}
          </div>

          <h2 className="overview-heading">Official modules</h2>
          <div className="cards cards-3">
            {libraries.map((l) => (
              <Link key={l.title} to={l.to} className="card">
                <h3 className="card-title">{l.title}</h3>
                <p className="card-text">{l.text}</p>
                <code className="card-code">vertex add {l.name}</code>
              </Link>
            ))}
          </div>
        </div>
      </main>
    </DocsShell>
  )
}
