import { useMemo, useState } from 'react'
import { userManualSections } from '../data/userManualContent'

const icons = {
  sparkles: '✦',
  user: '◎',
  grid: '▦',
  box: '◇',
  message: '◌',
  users: '◉',
  chart: '↗',
  settings: '⚙',
}

function matchesTopic(topic, query) {
  if (!query) return true
  const searchableText = [topic.title, topic.body, ...(topic.bullets || []), ...(topic.steps || []), topic.tip || ''].join(' ')
  return searchableText.toLowerCase().includes(query.toLowerCase())
}

function Topic({ topic }) {
  return (
    <article className="border-t border-slate-100 py-5 first:border-t-0 first:pt-1 last:pb-1">
      <h3 className="text-base font-bold text-slate-900">{topic.title}</h3>
      {topic.body && <p className="mt-2 text-sm leading-6 text-slate-600">{topic.body}</p>}
      {topic.steps && (
        <ol className="mt-4 space-y-3">
          {topic.steps.map((step, index) => (
            <li key={step} className="flex gap-3 text-sm leading-6 text-slate-600">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-violet-50 text-xs font-bold text-violet-600">{index + 1}</span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      )}
      {topic.bullets && (
        <ul className="mt-4 space-y-2 text-sm leading-6 text-slate-600">
          {topic.bullets.map((bullet) => <li key={bullet} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-500" />{bullet}</li>)}
        </ul>
      )}
      {topic.tip && <p className="mt-4 rounded-xl border border-violet-100 bg-violet-50 px-4 py-3 text-sm leading-6 text-violet-800"><strong>Tip:</strong> {topic.tip}</p>}
    </article>
  )
}

function Section({ section, open, onToggle }) {
  return (
    <section id={section.id} className="scroll-mt-6 rounded-2xl border border-slate-200 bg-white shadow-sm">
      <button type="button" onClick={onToggle} aria-expanded={open} className="flex w-full items-center gap-4 p-5 text-left sm:p-6">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-xl text-violet-600">{icons[section.icon]}</span>
        <span className="min-w-0 flex-1"><span className="block text-base font-bold text-slate-900">{section.title}</span><span className="mt-1 block text-sm text-slate-500">{section.summary}</span></span>
        <span className={`text-xl text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`}>⌄</span>
      </button>
      {open && <div className="border-t border-slate-100 px-5 pb-6 sm:px-6"><div className="pt-4">{section.topics.map((topic) => <Topic key={topic.title} topic={topic} />)}</div></div>}
    </section>
  )
}

export default function UserManualPage() {
  const [query, setQuery] = useState('')
  const [openSections, setOpenSections] = useState(() => new Set(['getting-started']))
  const filteredSections = useMemo(() => userManualSections.map((section) => {
    const sectionMatches = section.title.toLowerCase().includes(query.toLowerCase())
    return { ...section, topics: sectionMatches ? section.topics : section.topics.filter((topic) => matchesTopic(topic, query)) }
  }).filter((section) => !query || section.title.toLowerCase().includes(query.toLowerCase()) || section.topics.length > 0), [query])

  const toggleSection = (id) => setOpenSections((current) => {
    const next = new Set(current)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    return next
  })

  return (
    <div className="space-y-6 pb-12">
      <div className="rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 p-6 text-white shadow-sm sm:p-8">
        <p className="text-sm font-medium text-violet-100">Help Center</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">Brand-E User Manual</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-violet-100">A practical guide to setting up your workspace, managing customers, and getting more from Brand-E.</p>
        <label className="mt-6 flex max-w-xl items-center gap-3 rounded-xl bg-white px-4 py-3 text-slate-400 shadow-sm">
          <span aria-hidden="true">⌕</span>
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search the manual" aria-label="Search the manual" className="w-full bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400" />
        </label>
      </div>

      <div className="grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
        <aside className="hidden lg:block">
          <div className="sticky top-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="px-2 pb-3 text-xs font-bold uppercase tracking-wider text-slate-400">On this page</p>
            <nav className="space-y-1" aria-label="Manual sections">
              {userManualSections.map((section) => <a key={section.id} href={`#${section.id}`} className="block rounded-lg px-2 py-2 text-sm text-slate-600 hover:bg-violet-50 hover:text-violet-600">{section.title}</a>)}
            </nav>
          </div>
        </aside>
        <div className="space-y-4">
          {filteredSections.length ? filteredSections.map((section) => <Section key={section.id} section={section} open={Boolean(query) || openSections.has(section.id)} onToggle={() => toggleSection(section.id)} />) : <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 shadow-sm">No manual topics match “{query}”.</div>}
        </div>
      </div>
    </div>
  )
}
