// The smaller marketing pages: Learn, Packages, Community, and Not found.
import { Link } from 'react-router-dom'
import { groupsOf, pageOf } from '../content/docs'
import { ArrowRight, ArrowUpRight, IconBook, IconBug, IconCode, IconEditor } from '../components/Icons'
import { GITHUB } from '../components/Header'
import { usePageTitle } from '../lib/usePageTitle'
import './Simple.css'

function PageHead({ title, lead }: { title: string; lead: string }) {
  return (
    <header className="page-head">
      <h1 className="page-title">{title}</h1>
      <p className="page-lead">{lead}</p>
    </header>
  )
}

export function Learn() {
  usePageTitle('Learn')
  const tour = groupsOf('docs').filter((g) => ['Get started', 'Language', 'Concurrency', 'GPU', 'Packages and modules'].includes(g.title))
  let n = 0
  return (
    <main id="main" className="container page">
      <PageHead
        title="Learn Vertex"
        lead="A tour of the language in short chapters. Each one explains an idea and shows a program that builds and runs."
      />
      <div className="tour">
        {tour.map((g) => (
          <section key={g.title} className="tour-group">
            <h2 className="tour-heading">{g.title}</h2>
            <ol className="tour-list">
              {g.pages.map((slug) => {
                const p = pageOf('docs', slug)!
                n += 1
                return (
                  <li key={slug}>
                    <Link to={`/docs/${slug}`} className="tour-item">
                      <span className="tour-number">{String(n).padStart(2, '0')}</span>
                      <span className="tour-text">
                        <span className="tour-title">{p.title}</span>
                        <span className="tour-lead">{p.lead}</span>
                      </span>
                      <ArrowRight className="tour-arrow" width={16} height={16} />
                    </Link>
                  </li>
                )
              })}
            </ol>
          </section>
        ))}
      </div>
    </main>
  )
}

const ways = [
  {
    icon: IconBug,
    title: 'Report a bug',
    text: 'Found something wrong in the compiler, the library or the docs? Open an issue with a small program that shows it.',
    href: `${GITHUB}/vertex/issues`,
    link: 'Open an issue',
  },
  {
    icon: IconCode,
    title: 'Contribute',
    text: 'The compiler, the backend, the modules and this website are all open source. Pull requests are welcome.',
    href: GITHUB,
    link: 'Browse the code',
  },
  {
    icon: IconEditor,
    title: 'Set up your editor',
    text: 'Syntax highlighting and language support for Vertex in Visual Studio Code.',
    href: `${GITHUB}/vscode-vertex`,
    link: 'Get the extension',
  },
  {
    icon: IconBook,
    title: 'Read the source',
    text: 'The compiler, the standard library, the backend and the official modules are all on GitHub.',
    href: GITHUB,
    link: 'Browse the repositories',
  },
]

export function Community() {
  usePageTitle('Community')
  return (
    <main id="main" className="container page">
      <PageHead
        title="Community"
        lead="Vertex is built in the open. Here’s how to get help, report problems and take part."
      />
      <div className="ways">
        {ways.map((w) => (
          <a key={w.title} href={w.href} target="_blank" rel="noreferrer" className="way">
            <w.icon width={22} height={22} />
            <span className="way-title">{w.title}</span>
            <span className="way-text">{w.text}</span>
            <span className="way-link">
              {w.link} <ArrowUpRight width={14} height={14} />
            </span>
          </a>
        ))}
      </div>
      <section className="page-section license">
        <h2 className="page-section-title">License</h2>
        <p className="page-lead">
          Vertex is dual-licensed under the MIT license and the Apache License (Version 2.0), at your option.
        </p>
      </section>
    </main>
  )
}

export function NotFound() {
  usePageTitle('Page not found')
  return (
    <main id="main" className="container page not-found">
      <PageHead title="Page not found" lead="The page you’re looking for doesn’t exist or has moved." />
      <div className="not-found-actions">
        <Link className="btn btn-primary" to="/">
          Go home
        </Link>
        <Link className="btn btn-secondary" to="/docs">
          Read the docs
        </Link>
      </div>
    </main>
  )
}
