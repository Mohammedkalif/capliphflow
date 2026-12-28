import { useEffect, useRef, useState } from 'react'
import { BookOpen, Search, Menu, X } from 'lucide-react'
import { groups, pages } from './docs'
import { CodeBlock } from './CodeBlock'

function Inline({ text }) {
  return text.split('`').map((part, i) => (i % 2 ? <code key={i}>{part}</code> : part))
}

function Section({ section, page }) {
  const { name, heading, text, methods, code } = section
  const showHeading = (name || heading) !== page.label
  return (
    <section id={name} className="doc-section">
      {showHeading && <h2>{name || heading}</h2>}
      <p>
        <Inline text={text} />
      </p>
      {methods && Object.keys(methods).length > 0 && (
        <dl className="methods">
          {Object.entries(methods).map(([signature, description]) => (
            <div key={signature} id={name + '.' + signature.split('(')[0]}>
              <dt>{signature}</dt>
              <dd>
                <Inline text={description} />
              </dd>
            </div>
          ))}
        </dl>
      )}
      {code && <CodeBlock code={code} />}
    </section>
  )
}

function Overview() {
  const paths = [
    ['install', 'Install CaliphFlow', 'Get the pip command and build your first decoder.'],
    ['transformer', 'Understand a model', 'Inspect a layer, count parameters or freeze an encoder.'],
    ['components', 'Register a component', 'Turn a PyTorch module into a reusable layer.'],
    ['override', 'Override a component', 'Change one block or replace a registered implementation.'],
    ['training', 'Train and evaluate', 'Run a training loop and resume from a checkpoint.'],
    ['api', 'Browse the API', 'Look up a class, function or return type by name.'],
  ]
  return (
    <div className="doc-paths">
      {paths.map(([id, title, description]) => (
        <a key={id} href={'#docs/' + id}>
          <strong>{title}</strong>
          {description}
        </a>
      ))}
    </div>
  )
}

function Reference() {
  return pages.map((page) => {
    const symbols = page.sections?.filter((section) => section.name)
    if (!symbols?.length) return null
    return (
      <section key={page.id} className="api-group">
        <h2>{page.id === 'troubleshooting' ? 'Package information' : page.label}</h2>
        <div className="flex flex-wrap gap-x-5 gap-y-1">
          {symbols.map(({ name }) => (
            <a key={name} href={destination(page, name)}>
              {name}
            </a>
          ))}
        </div>
      </section>
    )
  })
}

function destination(page, target) {
  return '#docs/' + page.id + (target && target !== page.label ? '/' + target : '')
}

// Prefer a matching class or method over a mention in a paragraph or example.
function matchPage(page, query) {
  const includes = (value) => value?.toLowerCase().includes(query)
  if (!query || includes(page.label) || includes(page.title)) return { page }
  for (const section of page.sections ?? []) {
    if (includes(section.name)) return { page, target: section.name }
    for (const signature of Object.keys(section.methods ?? {})) {
      const method = signature.split('(')[0]
      if (includes(section.name + '.' + method) || includes(method)) {
        return { page, target: section.name + '.' + method }
      }
    }
  }
  if (includes(page.intro) || includes(page.code)) return { page }
  for (const section of page.sections ?? []) {
    if (
      [section.heading, section.text, section.code, ...Object.values(section.methods ?? {})].some(
        includes,
      )
    ) {
      return { page, target: section.name }
    }
  }
}

function DocsIndex({ current }) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const sidebar = useRef(null)
  const search = query.trim().toLowerCase().replace(/\(\)$/, '')
  const results = groups
    .map(([name, entries]) => [name, entries.map((page) => matchPage(page, search)).filter(Boolean)])
    .filter(([, entries]) => entries.length)

  useEffect(() => {
    const nav = sidebar.current
    if (search) {
      nav.scrollTop = 0
      return
    }
    const selected = nav.querySelector('[aria-current]')
    if (selected && nav.scrollHeight > nav.clientHeight) {
      const top = selected.offsetTop
      if (top < nav.scrollTop + 55 || top + selected.offsetHeight > nav.scrollTop + nav.clientHeight) {
        nav.scrollTop = top - nav.clientHeight / 2
      }
    }
  }, [current, search])

  return (
    <div ref={sidebar} className="docs-index">
      <button
        className="docs-toggle items-center gap-3"
        aria-expanded={open}
        aria-controls="guides"
        onClick={() => setOpen(!open)}
      >
        {open ? <X size={18} /> : <Menu size={18} />}Browse guides
      </button>
      <aside id="guides" className={open ? 'expanded' : ''}>
        <h2 className="flex items-center gap-2">
          <BookOpen size={18} />
          Documentation
        </h2>
        <label className="search flex items-center gap-2">
          <Search size={16} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search docs and API"
            type="search"
            aria-label="Search docs and API"
          />
        </label>
        <nav aria-label="Documentation">
          {results.map(([name, entries]) => (
            <div key={name}>
              <h3>{name}</h3>
              {entries.map(({ page, target }) => (
                <a
                  href={destination(page, target)}
                  key={page.id}
                  aria-current={page === current ? 'page' : undefined}
                  onClick={() => {
                    setOpen(false)
                    setQuery('')
                  }}
                >
                  {target || page.label}
                </a>
              ))}
            </div>
          ))}
          {!results.length && <p role="status">No matches. Try a class or method name.</p>}
        </nav>
      </aside>
    </div>
  )
}

export function Docs({ id }) {
  const pageId = id === 'migration' ? 'export' : id
  const current = pages.find((page) => page.id === pageId) || pages[0]
  const next = pages[(pages.indexOf(current) + 1) % pages.length]
  return (
    <main className="shell docs-layout">
      <DocsIndex current={current} />
      <article className="guide min-w-0" key={current.id}>
        <span className="eyebrow">CaliphFlow / v0.2.0</span>
        <h1>{current.title || current.label}</h1>
        {current.intro && (
          <p>
            <Inline text={current.intro} />
          </p>
        )}
        {current.code && <CodeBlock code={current.code} language={current.language} />}
        {current.id === 'guides' && <Overview />}
        {current.id === 'api' && <Reference />}
        {current.sections?.map((section) => (
          <Section key={section.name || section.heading} section={section} page={current} />
        ))}
        <div className="docs-links flex items-center justify-between flex-wrap gap-4">
          <a
            className="flex items-center gap-2"
            href={current.id === 'api' ? '#docs/guides' : '#docs/api'}
          >
            <BookOpen size={16} />
            {current.id === 'api' ? 'Overview' : 'API reference'}
          </a>
          <a className="button secondary" href={'#docs/' + next.id}>
            Next · {next.label}
          </a>
        </div>
      </article>
    </main>
  )
}
