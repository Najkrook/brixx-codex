'use client'

import { useState } from 'react'
import { Archive } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { archiveReference } from '@/app/actions/references'

export function ArchiveButton({ projectId, title }: { projectId: number; title: string }) {
  const router = useRouter()
  const [pending, setPending] = useState(false)
  async function archive() {
    if (!window.confirm(`Arkivera ${title}? Projektet tas bort från den publika webbplatsen.`)) return
    setPending(true)
    const result = await archiveReference(projectId)
    if (!result.ok) window.alert(result.error)
    setPending(false)
    router.refresh()
  }
  return <button className="team-icon-button" type="button" onClick={archive} disabled={pending} aria-label={`Arkivera ${title}`}><Archive size={17} /></button>
}
