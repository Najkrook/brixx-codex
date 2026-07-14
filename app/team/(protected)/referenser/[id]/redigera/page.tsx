import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { notFound } from 'next/navigation'
import { EditReferenceForm } from '@/components/team/EditReferenceForm'
import { getTeamReference } from '@/lib/team-data'

type Params = Promise<{ id: string }>

export default async function EditReferencePage({ params }: { params: Params }) {
  const { id } = await params
  const projectId = Number(id)
  if (!Number.isInteger(projectId)) notFound()
  const project = await getTeamReference(projectId)
  if (!project) notFound()
  return <main className="team-page team-page--upload"><div className="team-page-heading"><div><Link href="/team"><ArrowLeft size={18} />Till referensbanken</Link><p className="team-eyebrow">Redigera referens</p><h1>{project.title}.</h1><p>Ändringar på publicerade projekt visas direkt på webbplatsen.</p></div></div><EditReferenceForm project={project} /></main>
}
