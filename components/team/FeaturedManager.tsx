'use client'

import { useState } from 'react'
import { Check, LoaderCircle } from 'lucide-react'
import { setFeaturedReferences } from '@/app/actions/references'
import type { ReferenceProject } from '@/lib/types'

export function FeaturedManager({ projects }: { projects: ReferenceProject[] }) {
  const published = projects.filter((project) => project.status === 'published')
  const initial = published.toSorted((a, b) => (a.featuredPosition ?? 99) - (b.featuredPosition ?? 99)).filter((project) => project.featuredPosition).map((project) => String(project.id))
  const [selected, setSelected] = useState([initial[0] ?? '', initial[1] ?? '', initial[2] ?? ''])
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState('')

  async function save() {
    setPending(true)
    setMessage('')
    const ids = selected.filter(Boolean).map(Number)
    const result = await setFeaturedReferences(ids)
    setMessage(result.ok ? 'Startsidan är uppdaterad.' : result.error)
    setPending(false)
  }

  return (
    <section className="team-featured">
      <div><p className="team-eyebrow">Startsidan</p><h2>Utvalda referenser</h2><p>Välj och ordna upp till tre projekt.</p></div>
      <div className="team-featured__controls">{[0, 1, 2].map((position) => <label key={position}><span>Position {position + 1}</span><select value={selected[position]} onChange={(event) => setSelected((current) => current.map((value, index) => index === position ? event.target.value : value))}><option value="">Ingen vald</option>{published.map((project) => <option key={project.id} value={project.id}>{project.title} · {project.location}</option>)}</select></label>)}<button type="button" onClick={save} disabled={pending}>{pending ? <LoaderCircle className="spin" size={17} /> : <Check size={17} />}Spara urval</button>{message ? <small role="status">{message}</small> : null}</div>
    </section>
  )
}
