import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CopyButton } from '../components/CodeBlock'
import { ArrowUpRight, CheckIcon, IconDownload } from '../components/Icons'
import {
  RELEASES,
  assetUrl,
  assets,
  detectOS,
  installers,
  megabytes,
  osNames,
  release,
  type OS,
} from '../content/release'
import { usePageTitle } from '../lib/usePageTitle'
import './Download.css'

const systems: OS[] = ['macos', 'linux', 'windows']

const requirements: Record<OS, string> = {
  macos: 'macOS on Apple silicon or Intel. Nothing else to install.',
  linux: 'Linux with glibc on x86-64 or Arm64. Programs link through the system C compiler, so install cc too (Debian or Ubuntu: sudo apt install build-essential).',
  windows: 'Windows on x86-64 or Arm64, in PowerShell 5.1 or 7. vsc links programs itself, so there is no Visual Studio to install.',
}

export function Download() {
  usePageTitle('Download')
  const [os, setOs] = useState<OS>(detectOS)
  const install = installers[os]
  const primary = assets.filter((a) => a.os === os)

  return (
    <main id="main" className="download">
      <section className="download-hero container">
        <p className="download-eyebrow">
          {release.version} · {release.date}
        </p>
        <h1 className="text-h1">Download Vertex</h1>
        <p className="download-lead">
          The vertex command, the vsc compiler and the standard library, installed together into one folder.
        </p>

        <div className="pill-tabs download-tabs" role="tablist" aria-label="Operating system">
          {systems.map((s) => (
            <button
              key={s}
              type="button"
              role="tab"
              aria-selected={s === os}
              className={`pill-tab ${s === os ? 'pill-tab-active' : ''}`}
              onClick={() => setOs(s)}
            >
              {osNames[s]}
            </button>
          ))}
        </div>

        <div className="install-card">
          <div className="install-card-visual" aria-hidden="true" />
          <div className="install-card-body">
            <h2 className="text-h4">Install on {osNames[os]}</h2>
            <p className="text-p2 install-card-text">
              Run this in {install.shell}. It downloads the build for your machine, checks it against the release&rsquo;s
              SHA-256 sums, and adds Vertex to your PATH.
            </p>
            <div className="install-line">
              <code>
                <span className="tok-prompt">{install.prompt}</span>
                {install.command}
              </code>
              <CopyButton text={install.command} label="Copy install command" />
            </div>
            <p className="install-check">
              Then open a new terminal and run <code>vertex --version</code>.
            </p>
            <div className="install-direct">
              {primary.map((a) => (
                <a key={a.file} className="btn btn-primary" href={assetUrl(a)}>
                  <IconDownload /> {osNames[os]}, {a.archLabel}
                </a>
              ))}
            </div>
            <p className="install-req">{requirements[os]}</p>
          </div>
        </div>
      </section>

      <section className="container download-section">
        <aside className="notice">
          <strong>New in {release.version}:</strong> a function that can fail returns <code>(T, error)</code>, and{' '}
          <code>if err != nil</code> handles it. <code>raises</code>, <code>raise</code> and <code>try … except</code> are gone, so
          code for 0.3 must change. <Link to="/docs/errors">Read how errors work</Link>.
        </aside>
      </section>

      <section className="container download-section">
        <div className="download-head">
          <h2 className="text-h3">All downloads</h2>
          <a className="btn btn-secondary btn-sm" href={release.notes} target="_blank" rel="noreferrer">
            Release notes <ArrowUpRight />
          </a>
        </div>
        <div className="asset-table" role="table" aria-label={`Vertex ${release.version} downloads`}>
          <div className="asset-row asset-row-head" role="row">
            <span role="columnheader">System</span>
            <span role="columnheader">Architecture</span>
            <span role="columnheader" className="hide-small">
              File
            </span>
            <span role="columnheader" className="hide-small">
              Size
            </span>
            <span role="columnheader">
              <span className="visually-hidden">Download</span>
            </span>
          </div>
          {assets.map((a) => (
            <div key={a.file} className={`asset-row ${a.os === os ? 'asset-row-current' : ''}`} role="row">
              <span role="cell" className="asset-system">
                {a.system}
              </span>
              <span role="cell">{a.archLabel}</span>
              <span role="cell" className="hide-small">
                <code>{a.file}</code>
              </span>
              <span role="cell" className="hide-small asset-size">
                {megabytes(a.bytes)}
              </span>
              <span role="cell" className="asset-action">
                <a className="btn btn-secondary btn-sm" href={assetUrl(a)} aria-label={`Download ${a.file}`}>
                  Download
                </a>
              </span>
            </div>
          ))}
        </div>
        <p className="download-fine">
          Each archive holds <code>bin/vertex</code>, <code>bin/vsc</code> and the standard library. Unpack it anywhere
          and put its <code>bin</code> folder on your PATH, or use the installer above, which does that for you.
        </p>
      </section>

      <section className="container download-section">
        <h2 className="text-h3 download-subhead">Verify a download</h2>
        <div className="verify">
          <p>
            Every release publishes <a href={release.checksums}>SHA256SUMS.txt</a>. The installer checks against it for
            you; to check an archive you downloaded yourself:
          </p>
          <div className="install-line install-line-block">
            <code>
              <span className="tok-prompt">$ </span>
              shasum -a 256 -c SHA256SUMS.txt --ignore-missing
            </code>
            <CopyButton text="shasum -a 256 -c SHA256SUMS.txt --ignore-missing" />
          </div>
        </div>
      </section>

      <section className="container download-section">
        <h2 className="text-h3 download-subhead">Other ways to install</h2>
        <div className="other-grid">
          <div className="other-card" id="source">
            <h3 className="text-h4">Build from source</h3>
            <p className="text-p2">
              Needs rustup and git. Builds a release vsc and vertex and installs them into the same layout as the
              installer. This is how to get what&rsquo;s on main.
            </p>
            <div className="install-line install-line-block">
              <code>
                <span className="tok-prompt">$ </span>git clone https://github.com/vertex-language/vertex{'\n'}
                <span className="tok-prompt">$ </span>cd vertex && ./x install
              </code>
              <CopyButton text={'git clone https://github.com/vertex-language/vertex\ncd vertex && ./x install'} />
            </div>
          </div>
          <div className="other-card">
            <h3 className="text-h4">A particular version</h3>
            <p className="text-p2">
              Set VERTEX_VERSION to a tag. VERTEX_HOME installs somewhere other than ~/.vertex, and
              VERTEX_NO_MODIFY_PATH=1 leaves your shell profile alone.
            </p>
            <div className="install-line install-line-block">
              <code>
                <span className="tok-prompt">$ </span>curl -fsSL https://vertex-language.github.io/install.sh |
                VERTEX_VERSION={release.version} sh
              </code>
              <CopyButton text={`curl -fsSL https://vertex-language.github.io/install.sh | VERTEX_VERSION=${release.version} sh`} />
            </div>
          </div>
          <div className="other-card">
            <h3 className="text-h4">Editor support</h3>
            <p className="text-p2">
              vscode-vertex highlights .vs files, Apple Pkl vs.mod and vs.sum manifests, and vertex blocks in Markdown.
              Package it from its checkout and install the .vsix.
            </p>
            <a className="text-link" href="https://github.com/vertex-language/vscode-vertex" target="_blank" rel="noreferrer">
              Get the extension <ArrowUpRight />
            </a>
          </div>
        </div>
      </section>

      <section className="container download-section">
        <div className="next-grid">
          <div className="check-card next-card">
            <h2 className="text-h4">What gets installed</h2>
            <ul className="check-list">
              <li>
                <CheckIcon />
                vertex and vsc in ~/.vertex/bin
              </li>
              <li>
                <CheckIcon />
                The sources of core, alloc and std
              </li>
              <li>
                <CheckIcon />
                The standard library&rsquo;s compiled metadata, built at install
              </li>
              <li>
                <CheckIcon />
                Git modules you add later, in ~/.vertex/git
              </li>
            </ul>
            <p className="text-p2 next-note">
              To update, run the installer again. To uninstall, delete ~/.vertex and the line it added to your shell
              profile.
            </p>
          </div>
          <div className="check-card next-card">
            <h2 className="text-h4">Next steps</h2>
            <ul className="check-list">
              <li>
                <CheckIcon />
                <span>
                  Run <code>vertex new hello</code>, then <code>vertex run</code>
                </span>
              </li>
              <li>
                <CheckIcon />
                Follow the quickstart
              </li>
              <li>
                <CheckIcon />
                Take the language tour
              </li>
            </ul>
            <div className="actions next-actions">
              <Link className="btn btn-primary" to="/docs/quickstart">
                Quickstart
              </Link>
              <Link className="btn btn-secondary" to="/learn">
                Language tour
              </Link>
            </div>
          </div>
        </div>
        <p className="download-fine download-previous">
          Looking for an older build? Every version is on <a href={RELEASES}>GitHub releases</a>.
        </p>
      </section>
    </main>
  )
}
