import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import {
  allPackages,
  callForm,
  instanceName,
  loadExamples,
  loadPackage,
  packageGroups,
  type ApiFunction,
  type ApiPackage,
  type ApiType,
  type Example,
} from '../content/api'
import { Shell, Toc, type TocEntry } from '../components/Shell'
import { CodeBlock, Highlighted } from '../components/CodeBlock'
import { Markdown } from '../components/Markdown'
import { InlineText } from '../components/InlineText'
import { ArrowRight } from '../components/Icons'
import { usePageTitle } from '../lib/usePageTitle'
import './PackagePage.css'

const GH = 'https://github.com/vertex-language'

export function PackagesShell({ group, children }: { group: string; children: ReactNode }) {
  const tabs = [
    { label: 'Overview', to: '/packages', active: group === 'Overview' },
    ...packageGroups.map((g) => ({
      label: g.title,
      to: `/packages/${g.packages[0].name}`,
      active: g.title === group,
    })),
  ]
  return (
    <Shell
      label="Packages"
      tabs={tabs}
      home={{ label: 'All packages', to: '/packages' }}
      groups={packageGroups.map((g) => ({
        title: g.title,
        links: g.packages.map((p) => ({ label: p.name, to: `/packages/${p.name}`, mono: true })),
      }))}
    >
      {children}
    </Shell>
  )
}

function Signature({ code }: { code: string }) {
  return (
    <pre className="api-sig">
      <code>
        <Highlighted code={code} lang="vertex" />
      </code>
    </pre>
  )
}

function ExampleBlock({ ex }: { ex: Example }) {
  return (
    <figure className="api-example">
      <CodeBlock code={ex.code} lang="vertex" title={ex.title} />
      {ex.run && ex.output && (
        <div className="api-example-output">
          <span className="api-example-output-label">Output</span>
          <pre>{ex.output}</pre>
        </div>
      )}
    </figure>
  )
}

type Ids = (base: string) => string

function useIds(): Ids {
  const seen = new Map<string, number>()
  return (base) => {
    const n = seen.get(base) ?? 0
    seen.set(base, n + 1)
    return n ? `${base}-${n + 1}` : base
  }
}

function Item({
  id,
  title,
  fn,
  examples,
}: {
  id: string
  title: string
  fn: ApiFunction
  examples: Example[]
}) {
  const isAsync = /\basync\b/.test(fn.sig.split('(')[0])
  return (
    <section className="api-item" id={id}>
      <h3 className="api-item-heading">
        <a href={`#${id}`}>
          <code>{title}</code>
        </a>
        {isAsync && <span className="api-badge">async</span>}
        {fn.constant && <span className="api-badge">constant</span>}
      </h3>
      <Signature code={fn.sig} />
      {fn.doc && (
        <div className="prose api-doc">
          <Markdown source={fn.doc} />
        </div>
      )}
      {examples.map((ex) => (
        <ExampleBlock key={ex.name} ex={ex} />
      ))}
    </section>
  )
}

function TypeSection({
  type,
  ids,
  examplesFor,
}: {
  type: ApiType
  ids: Ids
  examplesFor: (key: string) => Example[]
}) {
  const id = `type-${type.name}`
  const inst = instanceName(type.name)
  const builtIn = type.kind === 'extension'
  return (
    <section className="api-type" id={id}>
      <h2 className="api-type-heading">
        <a href={`#${id}`}>
          <span className="api-kind">{builtIn ? 'type' : type.kind}</span>
          <code>{type.name}</code>
        </a>
      </h2>
      {type.sig && type.sig !== `${type.kind} ${type.name}` && <Signature code={type.sig} />}
      {type.doc && (
        <div className="prose api-doc">
          <Markdown source={type.doc} />
        </div>
      )}
      {type.alsoOn && type.alsoOn.length > 0 && (
        <p className="api-note">
          The same methods are on {type.alsoOn.map((t, i) => (
            <span key={t}>
              {i > 0 && (i === type.alsoOn!.length - 1 ? ' and ' : ', ')}
              <code className="inline-code">{t}</code>
            </span>
          ))}
          , with {type.name} replaced by each type.
        </p>
      )}
      {(type.traits.length > 0 || type.derives.length > 0) && (
        <div className="api-traits">
          <span className="api-traits-label">Implements</span>
          {[...new Set([...type.derives, ...type.traits])].map((t) => (
            <code key={t} className="api-chip">
              {t}
            </code>
          ))}
        </div>
      )}
      {examplesFor(type.name).map((ex) => (
        <ExampleBlock key={ex.name} ex={ex} />
      ))}
      {type.fields.length > 0 && (
        <div className="api-block">
          <h4 className="api-block-title">Fields</h4>
          <div className="table-wrap">
            <table className="api-table">
              <tbody>
                {type.fields.map((f) => (
                  <tr key={f.name}>
                    <td>
                      <code>{f.name}</code>
                    </td>
                    <td>
                      <code className="api-type-ref">
                        <Highlighted code={f.type} lang="vertex" />
                      </code>
                    </td>
                    <td>{f.doc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {type.variants.length > 0 && (
        <div className="api-block">
          <h4 className="api-block-title">Variants</h4>
          <div className="table-wrap">
            <table className="api-table">
              <tbody>
                {type.variants.map((v) => (
                  <tr key={v.name}>
                    <td>
                      <code className="api-type-ref">
                        <Highlighted code={`${type.name}.${v.sig}`} lang="vertex" />
                      </code>
                    </td>
                    <td>
                      <Markdown source={v.doc} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {type.methods.length > 0 && (
        <div className="api-block">
          <h4 className="api-block-title">{type.kind === 'trait' ? 'Required and provided methods' : 'Methods'}</h4>
          {type.methods.map((m) => {
            const owner = m.static || m.constant ? type.name : inst
            return (
              <Item
                key={m.sig}
                id={ids(`${type.name}-${m.name}`)}
                title={m.constant ? `${type.name}.${m.name}` : `${owner}.${callForm(m.name, m.sig)}`}
                fn={m}
                examples={examplesFor(`${type.name}.${m.name}`)}
              />
            )
          })}
        </div>
      )}
    </section>
  )
}

export function PackagePage() {
  const name = useParams()['*'] ?? ''
  const entry = allPackages.find((p) => p.name === name)
  const [pkg, setPkg] = useState<ApiPackage | null>(null)
  const [examples, setExamples] = useState<Example[]>([])
  usePageTitle(entry ? `${name} package` : 'Packages')

  useEffect(() => {
    let live = true
    setPkg(null)
    setExamples([])
    loadPackage(name).then((p) => live && setPkg(p))
    loadExamples(name).then((e) => live && setExamples(e))
    return () => {
      live = false
    }
  }, [name])

  const ids = useIds()
  const { hash } = useLocation()

  // The page renders after its data loads, so jump to the anchor then.
  useEffect(() => {
    if (!pkg || !hash) return
    requestAnimationFrame(() => document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView())
  }, [pkg, examples, hash])

  const { general, examplesFor } = useMemo(() => {
    const byTarget = new Map<string, Example[]>()
    const general: Example[] = []
    for (const ex of examples) {
      if (!ex.for.length) general.push(ex)
      for (const t of ex.for) {
        if (!byTarget.has(t)) byTarget.set(t, [])
        byTarget.get(t)!.push(ex)
      }
    }
    return { general, examplesFor: (k: string) => byTarget.get(k) ?? [] }
  }, [examples])

  if (!entry) {
    return (
      <PackagesShell group="Overview">
        <main id="main" className="docs-main">
          <article className="docs-article">
            <h1 className="docs-title">Package not found</h1>
            <p className="docs-lead">
              There's no package called <code className="inline-code">{name}</code>.{' '}
              <Link to="/packages">See all packages</Link>.
            </p>
          </article>
        </main>
      </PackagesShell>
    )
  }

  const types = pkg?.types ?? []
  const realTypes = types.filter((t) => t.kind !== 'extension')
  const importNames = realTypes.slice(0, 3).map((t) => t.name)
  const importLine =
    `import "${name}"` + (importNames.length ? `\nimport { ${importNames.join(', ')} } from "${name}"` : '')
  const moduleName = pkg?.module

  const toc: TocEntry[] = pkg
    ? [
        { id: 'overview', text: 'Overview' },
        ...(general.length ? [{ id: 'examples', text: 'Examples' }] : []),
        ...(pkg.functions.length ? [{ id: 'functions', text: 'Functions' }] : []),
        ...(pkg.constants.length ? [{ id: 'constants', text: 'Constants' }] : []),
        ...types.map((t) => ({ id: `type-${t.name}`, text: t.name })),
      ]
    : []

  return (
    <PackagesShell group={entry.group}>
      <main id="main" className="docs-main">
        <article className="docs-article api-article">
          <p className="docs-eyebrow">{entry.group}</p>
          <h1 className="docs-title api-title">{name}</h1>
          <p className="docs-lead">
            <InlineText text={entry.summary} />
          </p>

          {!pkg && <p className="api-loading">Loading…</p>}

          {pkg && (
            <>
              <section id="overview" className="api-overview">
                {moduleName && (
                  <CodeBlock
                    code={`vertex add ${moduleName} --git ${GH}/${moduleName}`}
                    lang="bash"
                    title="Add the module"
                  />
                )}
                <CodeBlock code={importLine} lang="vertex" title="Import" />
                {pkg.doc && (
                  <div className="prose api-doc">
                    <Markdown source={pkg.doc} />
                  </div>
                )}
                <div className="api-stats">
                  {pkg.functions.length > 0 && <span>{pkg.functions.length} functions</span>}
                  {realTypes.length > 0 && <span>{realTypes.length} types</span>}
                  <span>{types.reduce((n, t) => n + t.methods.length, 0)} methods</span>
                </div>
              </section>

              {general.length > 0 && (
                <section id="examples" className="api-section">
                  <h2 className="api-section-title">Examples</h2>
                  {general.map((ex) => (
                    <ExampleBlock key={ex.name} ex={ex} />
                  ))}
                </section>
              )}

              {pkg.functions.length > 0 && (
                <section id="functions" className="api-section">
                  <h2 className="api-section-title">Functions</h2>
                  {pkg.functions.map((f) => (
                    <Item
                      key={f.sig}
                      id={ids(`fn-${f.name}`)}
                      title={`${name.split('/').pop()}.${callForm(f.name, f.sig)}`}
                      fn={f}
                      examples={examplesFor(f.name)}
                    />
                  ))}
                </section>
              )}

              {pkg.constants.length > 0 && (
                <section id="constants" className="api-section">
                  <h2 className="api-section-title">Constants</h2>
                  {pkg.constants.map((c) => (
                    <Item key={c.name} id={ids(`const-${c.name}`)} title={c.name} fn={{ ...c, constant: true }} examples={[]} />
                  ))}
                </section>
              )}

              {types.length > 0 && (
                <div className="api-section">
                  <h2 className="api-section-title api-section-types">Types</h2>
                  {types.map((t) => (
                    <TypeSection key={t.name} type={t} ids={ids} examplesFor={examplesFor} />
                  ))}
                </div>
              )}
            </>
          )}
        </article>
        <Toc entries={toc} />
      </main>
    </PackagesShell>
  )
}

export function PackagesIndex() {
  usePageTitle('Packages')
  return (
    <PackagesShell group="Overview">
      <main id="main" className="docs-main">
        <div className="overview">
          <h1 className="docs-title">Packages</h1>
          <p className="docs-lead">
            Every program gets the standard library. Official modules are one command away. Each page lists
            every public function, type and method, with examples.
          </p>
          {packageGroups.map((g) => (
            <section key={g.title}>
              <h2 className="overview-heading">{g.title}</h2>
              <div className="cards cards-3">
                {g.packages.map((p) => (
                  <Link key={p.name} to={`/packages/${p.name}`} className="card">
                    <h3 className="card-title">
                      <code className="card-title-code">{p.name}</code>
                    </h3>
                    <p className="card-text">
                      <InlineText text={p.summary} />
                    </p>
                    <span className="card-link">
                      {p.items} items <ArrowRight width={14} height={14} />
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      </main>
    </PackagesShell>
  )
}
