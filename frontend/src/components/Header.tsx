import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Wordmark } from './Mark'
import { ArrowUpRight, CloseIcon, MenuIcon, SearchIcon } from './Icons'
import { Search } from './Search'
import './Header.css'

export const GITHUB = 'https://github.com/vertex-language'

type MenuLink = { label: string; to?: string; href?: string }
type Menu = { label: string; feature: MenuLink[]; groups: { title: string; links: MenuLink[] }[] }
type NavItem = { to: string; label: string; menu?: Menu }

const nav: NavItem[] = [
  {
    to: '/docs',
    label: 'Docs',
    menu: {
      label: 'Explore the docs',
      feature: [
        { label: 'Quickstart', to: '/docs/quickstart' },
        { label: 'Key concepts', to: '/docs/concepts' },
        { label: 'Run code on the GPU', to: '/docs/gpu' },
      ],
      groups: [
        {
          title: 'Language',
          links: [
            { label: 'Values and types', to: '/docs/values' },
            { label: 'Ownership and borrowing', to: '/docs/ownership' },
            { label: 'Traits and generics', to: '/docs/traits' },
            { label: 'Handle errors', to: '/docs/errors' },
            { label: 'Async', to: '/docs/async' },
          ],
        },
        {
          title: 'Build',
          links: [
            { label: 'Packages and modules', to: '/docs/packages' },
            { label: 'The vertex command', to: '/docs/cli' },
            { label: 'Testing', to: '/docs/testing' },
            { label: 'Calling C', to: '/docs/c' },
            { label: 'Grammar', to: '/docs/grammar' },
          ],
        },
      ],
    },
  },
  {
    to: '/learn',
    label: 'Learn',
    menu: {
      label: 'Learn Vertex',
      feature: [
        { label: 'Language tour', to: '/learn' },
        { label: 'Write kernels', to: '/docs/gpu-kernels' },
        { label: 'Tensors', to: '/docs/tensor' },
      ],
      groups: [
        {
          title: 'Start here',
          links: [
            { label: 'Install Vertex', to: '/download' },
            { label: 'Quickstart', to: '/docs/quickstart' },
            { label: 'Functions and closures', to: '/docs/functions' },
            { label: 'Structs and methods', to: '/docs/structs' },
          ],
        },
        {
          title: 'Go further',
          links: [
            { label: 'Threads', to: '/docs/threads' },
            { label: 'HTTP', to: '/docs/http' },
            { label: 'Cryptography', to: '/docs/crypto' },
            { label: 'Windows and input', to: '/docs/window' },
          ],
        },
      ],
    },
  },
  {
    to: '/packages',
    label: 'Packages',
    menu: {
      label: 'Browse packages',
      feature: [
        { label: 'All packages', to: '/packages' },
        { label: 'Standard library', to: '/docs/std' },
        { label: 'GPU', to: '/packages/gpu' },
      ],
      groups: [
        {
          title: 'Official modules',
          links: [
            { label: 'http', to: '/packages/http' },
            { label: 'websocket', to: '/packages/websocket' },
            { label: 'tls', to: '/packages/tls' },
            { label: 'crypto', to: '/packages/crypto' },
            { label: 'tensor', to: '/packages/tensor' },
            { label: 'window', to: '/packages/window' },
            { label: 'url', to: '/packages/url' },
          ],
        },
        {
          title: 'Standard library',
          links: [
            { label: 'fs', to: '/packages/fs' },
            { label: 'net', to: '/packages/net' },
            { label: 'task', to: '/packages/task' },
            { label: 'thread', to: '/packages/thread' },
            { label: 'collections', to: '/packages/collections' },
          ],
        },
      ],
    },
  },
  {
    to: '/obsidian',
    label: 'Obsidian',
    menu: {
      label: 'The Obsidian backend',
      feature: [
        { label: 'Overview', to: '/obsidian' },
        { label: 'Quickstart', to: '/obsidian/quickstart' },
        { label: 'Instruction reference', to: '/obsidian/instructions' },
      ],
      groups: [
        {
          title: 'Guides',
          links: [
            { label: 'The IR', to: '/obsidian/ir' },
            { label: 'Use the library', to: '/obsidian/library' },
            { label: 'Run code in memory', to: '/obsidian/jit' },
            { label: 'Objects and linking', to: '/obsidian/linking' },
            { label: 'GPU kernels', to: '/obsidian/gpu' },
          ],
        },
        {
          title: 'Reference',
          links: [
            { label: 'Targets', to: '/obsidian/targets' },
            { label: 'Architecture', to: '/obsidian/architecture' },
            { label: 'Contributing', to: '/obsidian/contributing' },
          ],
        },
      ],
    },
  },
  { to: '/community', label: 'Community' },
]

function MenuAnchor({ link, className }: { link: MenuLink; className: string }) {
  if (link.to) {
    return (
      <Link to={link.to} className={className}>
        {link.label}
      </Link>
    )
  }
  return (
    <a href={link.href} className={className} target="_blank" rel="noreferrer">
      {link.label} <ArrowUpRight />
    </a>
  )
}

export function Header() {
  const [searchOpen, setSearchOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [openMenu, setOpenMenu] = useState<string | null>(null)
  const closeTimer = useRef<number | undefined>(undefined)
  const location = useLocation()

  useEffect(() => {
    setMenuOpen(false)
    setOpenMenu(null)
  }, [location.pathname])

  useEffect(() => {
    document.body.classList.toggle('menu-open', menuOpen)
  }, [menuOpen])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen((o) => !o)
      }
      if (e.key === 'Escape') {
        setOpenMenu(null)
        setMenuOpen(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const open = (label: string | null) => {
    window.clearTimeout(closeTimer.current)
    setOpenMenu(label)
  }
  const closeSoon = () => {
    window.clearTimeout(closeTimer.current)
    closeTimer.current = window.setTimeout(() => setOpenMenu(null), 120)
  }

  const active = nav.find((n) => n.label === openMenu)?.menu

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to main content
      </a>
      <header className={`site-header ${menuOpen ? 'site-header-menu' : ''}`}>
        <div className="site-header-inner">
          <Link to="/" className="site-header-home" aria-label="Vertex home">
            <Wordmark />
          </Link>
          <nav className="site-nav" aria-label="Main" onMouseLeave={closeSoon}>
            <ul>
              {nav.map((n) => (
                <li key={n.to} onMouseEnter={() => open(n.menu ? n.label : null)}>
                  <NavLink
                    to={n.to}
                    className="site-nav-link"
                    aria-expanded={n.menu ? openMenu === n.label : undefined}
                    onFocus={() => open(n.menu ? n.label : null)}
                  >
                    {n.label}
                  </NavLink>
                </li>
              ))}
            </ul>
            <button
              type="button"
              className="site-nav-search"
              aria-label="Search the docs"
              title="Search (⌘K)"
              onClick={() => setSearchOpen(true)}
            >
              <SearchIcon width={16} height={16} />
            </button>
            {active && (
              <div className="mega" onMouseEnter={() => open(openMenu)} onMouseLeave={closeSoon}>
                <div className="mega-inner">
                  <div className="mega-feature">
                    <p className="mega-label">{active.label}</p>
                    {active.feature.map((l) => (
                      <MenuAnchor key={l.label} link={l} className="mega-big" />
                    ))}
                  </div>
                  {active.groups.map((g) => (
                    <div key={g.title} className="mega-group">
                      <p className="mega-label">{g.title}</p>
                      {g.links.map((l) => (
                        <MenuAnchor key={l.label} link={l} className="mega-small" />
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </nav>
          <div className="site-header-actions">
            <a className="btn btn-secondary btn-sm hide-mobile" href={GITHUB} target="_blank" rel="noreferrer">
              GitHub <ArrowUpRight />
            </a>
            <Link className="btn btn-primary btn-sm hide-mobile" to="/download">
              Download
            </Link>
            <button
              type="button"
              className="icon-button show-mobile"
              aria-label="Search the docs"
              onClick={() => setSearchOpen(true)}
            >
              <SearchIcon width={18} height={18} />
            </button>
            <button
              type="button"
              className="icon-button show-mobile"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((o) => !o)}
            >
              {menuOpen ? <CloseIcon width={20} height={20} /> : <MenuIcon width={20} height={20} />}
            </button>
          </div>
        </div>
      </header>
      {active && <div className="mega-scrim" aria-hidden="true" onMouseEnter={closeSoon} />}
      {menuOpen && (
        <nav className="mobile-nav" aria-label="Main">
          {nav.map((n) => (
            <NavLink key={n.to} to={n.to} className="mobile-nav-link">
              {n.label}
            </NavLink>
          ))}
          <hr />
          <Link className="mobile-nav-link mobile-nav-strong" to="/download">
            Download
          </Link>
          <a className="mobile-nav-link" href={GITHUB} target="_blank" rel="noreferrer">
            GitHub <ArrowUpRight width={20} height={20} />
          </a>
        </nav>
      )}
      {searchOpen && <Search onClose={() => setSearchOpen(false)} />}
    </>
  )
}
