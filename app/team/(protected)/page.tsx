import Link from 'next/link'
import { ArrowUpRight, Plus, Settings2 } from 'lucide-react'
import { ArchiveButton } from '@/components/team/ArchiveButton'
import { FeaturedManager } from '@/components/team/FeaturedManager'
import { getTeamReferences } from '@/lib/team-data'

export const metadata = { title: 'Referensbank' }

const statusLabels = { published: 'Publicerad', processing: 'Bearbetas', archived: 'Arkiverad' }

export default async function TeamDashboardPage() {
  const projects = await getTeamReferences()
  return (
    <main className="team-page">
      <header className="team-dashboard-heading"><div><p className="team-eyebrow">Teamyta</p><h1>Referensbanken.</h1><p>Publicera nytt från mobilen eller justera det som redan syns på webbplatsen.</p></div><Link className="team-primary-button" href="/team/referenser/ny"><Plus size={19} />Ny referens</Link></header>
      <FeaturedManager projects={projects} />
      <section className="team-projects"><div className="team-projects__heading"><h2>Alla projekt</h2><span>{projects.length} projekt</span></div><div className="team-project-list">{projects.map((project) => { const cover = project.images.find((image) => image.isCover) ?? project.images[0]; return <article key={project.id}><div className="team-project-thumb">{cover ? <img src={cover.publicUrl} alt="" /> : null}<span className={`team-status team-status--${project.status}`}>{statusLabels[project.status]}</span></div><div className="team-project-copy"><h3>{project.title}</h3><p>{project.location}</p><small>Uppdaterad {new Intl.DateTimeFormat('sv-SE', { dateStyle: 'medium' }).format(new Date(project.updatedAt))}</small></div><div className="team-project-actions">{project.status === 'published' ? <Link className="team-icon-button" href={`/referenser/${project.slug}`} target="_blank" aria-label={`Visa ${project.title}`}><ArrowUpRight size={18} /></Link> : null}<Link className="team-icon-button" href={`/team/referenser/${project.id}/redigera`} aria-label={`Redigera ${project.title}`}><Settings2 size={18} /></Link>{project.status !== 'archived' ? <ArchiveButton projectId={project.id} title={project.title} /> : null}</div></article>})}</div></section>
    </main>
  )
}
