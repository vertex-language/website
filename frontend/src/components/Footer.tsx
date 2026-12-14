import { Link } from 'react-router-dom'
import { Mark } from './Mark'
import './Footer.css'

const GH = 'https://github.com/vertex-language'

type FooterLink = { label: string; to?: string; href?: string }

const columns: { title: string; links: FooterLink[] }[] = [
  {
    title: 'Language',
    links: [
      { label: 'Overview', to: '/docs' },
      { label: 'Key concepts', to: '/docs/concepts' },
      { label: 'Learn', to: '/learn' },
      { label: 'Grammar', to: '/docs/grammar' },
    ],
  },
  {
    title: 'Docs',
    links: [
      { label: 'Quickstart', to: '/docs/quickstart' },
      { label: 'Install Vertex', to: '/docs/install' },
      { label: 'Packages and modules', to: '/docs/packages' },
      { label: 'The vertex command', to: '/docs/cli' },
    ],
  },
  {
    title: 'Packages',
    links: [
      { label: 'All packages', to: '/packages' },
      { label: 'gpu', to: '/packages/gpu' },
      { label: 'http', to: '/packages/http' },
      { label: 'crypto', to: '/packages/crypto' },
      { label: 'tensor', to: '/packages/tensor' },
    ],
  },
  {
    title: 'Community',
    links: [
      { label: 'GitHub', href: GH },
      { label: 'Report a bug', href: `${GH}/vertex/issues` },
      { label: 'Contribute', to: '/community' },
      { label: 'VS Code extension', href: `${GH}/vscode-vertex` },
    ],
  },
  {
    title: 'Project',
    links: [
      { label: 'Compiler', href: `${GH}/vertex` },
      { label: 'Obsidian backend', to: '/obsidian' },
      { label: 'Website source', href: `${GH}/website` },
      { label: 'License', href: `${GH}/vertex/blob/main/COPYRIGHT` },
    ],
  },
]

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          {columns.map((c) => (
            <div key={c.title}>
              <h2 className="footer-heading">{c.title}</h2>
              <ul>
                {c.links.map((l) => (
                  <li key={l.label}>
                    {l.to ? (
                      <Link to={l.to}>{l.label}</Link>
                    ) : (
                      <a href={l.href} target="_blank" rel="noreferrer">
                        {l.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="footer-bottom">
          <span className="footer-mark">
            <Mark size={18} /> Vertex © 2026
          </span>
          <span>Dual-licensed under MIT and Apache 2.0</span>
        </div>
      </div>
    </footer>
  )
}
