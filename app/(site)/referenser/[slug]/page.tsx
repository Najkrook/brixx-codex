import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowIcon } from '@/components/ArrowIcon'
import { ContactBand } from '@/components/ContactBand'
import { getAdjacentReferences, getReferenceBySlug } from '@/lib/references'
import { productLabels } from '@/lib/types'

type Params = Promise<{ slug: string }>

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params
  const project = await getReferenceBySlug(slug)
  if (!project) return { title: 'Referensen kunde inte hittas' }
  const cover = project.images.find((image) => image.isCover) ?? project.images[0]
  const description = project.description ?? `${project.title}, ett referensprojekt från BRIXX i ${project.location}.`
  return {
    title: `${project.title} · ${project.location}`,
    description,
    alternates: { canonical: `/referenser/${project.slug}` },
    openGraph: { type: 'article', title: project.title, description, images: cover ? [cover.publicUrl] : undefined },
  }
}

export default async function ReferenceDetailPage({ params }: { params: Params }) {
  const { slug } = await params
  const project = await getReferenceBySlug(slug)
  if (!project) notFound()
  const { previous, next } = await getAdjacentReferences(project)
  const cover = project.images.find((image) => image.isCover) ?? project.images[0]

  return (
    <main className="reference-detail">
      <section className="reference-detail__hero">{cover ? <img src={cover.publicUrl} alt={cover.altText ?? `${project.title} i ${project.location}`} width="1920" height="1080" fetchPriority="high" /> : null}</section>
      <section className="reference-detail__content section-light"><div className="shell"><Link className="reference-back" href="/referenser"><ArrowIcon direction="left" />Alla referensprojekt</Link><div className="reference-detail__intro"><div><h1>{project.title}</h1><p className="reference-detail__location">{project.location}</p>{project.description ? <p className="reference-detail__lead">{project.description}</p> : null}</div><dl>{project.products.map((product) => <div key={product}><dt>Lösning</dt><dd>{productLabels[product]}</dd></div>)}</dl></div>
        {project.images.length > 1 ? <div className="reference-gallery">{project.images.map((image) => <figure key={image.id}><img src={image.publicUrl} alt={image.altText ?? `${project.title} i ${project.location}`} width="1200" height="900" loading={image.isCover ? undefined : 'lazy'} /></figure>)}</div> : null}
        <nav className="reference-adjacent" aria-label="Fler referensprojekt"><div>{previous ? <Link href={`/referenser/${previous.slug}`}><ArrowIcon direction="left" />Föregående projekt</Link> : null}</div><div>{next ? <Link href={`/referenser/${next.slug}`}>Nästa projekt<ArrowIcon /></Link> : null}</div></nav>
      </div></section>
      <ContactBand />
    </main>
  )
}
