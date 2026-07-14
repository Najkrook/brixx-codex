import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowIcon } from '@/components/ArrowIcon'
import { ContactBand } from '@/components/ContactBand'
import { getPublishedReferences } from '@/lib/references'
import { productLabels, productSlugs, type ProductSlug } from '@/lib/types'

export const metadata: Metadata = {
  title: 'Referensprojekt',
  description: 'Utforska utemiljöer skapade av BRIXX för hotell, restauranger och caféer över hela Sverige.',
  alternates: { canonical: '/referenser' },
}

type SearchParams = Promise<Record<string, string | string[] | undefined>>

function valueOf(value: string | string[] | undefined) { return Array.isArray(value) ? value[0] : value }

function queryHref(product: string, search: string, cursor?: string | null) {
  const params = new URLSearchParams()
  if (product !== 'alla') params.set('produkt', product)
  if (search) params.set('sok', search)
  if (cursor) params.set('cursor', cursor)
  const query = params.toString()
  return query ? `/referenser?${query}` : '/referenser'
}

export default async function ReferencesPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams
  const requestedProduct = valueOf(params.produkt) ?? 'alla'
  const product = productSlugs.includes(requestedProduct as ProductSlug) ? requestedProduct as ProductSlug : 'alla'
  const search = (valueOf(params.sok) ?? '').slice(0, 80)
  const cursor = valueOf(params.cursor)
  const { projects, nextCursor } = await getPublishedReferences({ product, search, cursor, limit: 6 })

  return (
    <main className="references-page">
      <section className="references-intro section-light">
        <div className="shell"><h1>Referensprojekt<span>.</span></h1><p>Utforska utemiljöer skapade för hotell, restauranger och caféer över hela Sverige.</p></div>
      </section>
      <section className="reference-browser section-light">
        <div className="shell reference-toolbar">
          <nav aria-label="Filtrera referensprojekt">
            <Link className={product === 'alla' ? 'is-active' : ''} href={queryHref('alla', search)}>Alla</Link>
            {productSlugs.map((slug) => <Link className={product === slug ? 'is-active' : ''} key={slug} href={queryHref(slug, search)}>{productLabels[slug]}</Link>)}
          </nav>
          <form action="/referenser" className="reference-search">
            {product !== 'alla' ? <input type="hidden" name="produkt" value={product} /> : null}
            <button className="reference-search__button" type="submit" aria-label="Sök"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="6" stroke="currentColor" strokeWidth="1.6" /><path d="m16 16 4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg></button><label><span className="sr-only">Sök ort eller projekt</span><input type="search" name="sok" defaultValue={search} placeholder="Sök ort eller projekt" /></label>
          </form>
        </div>
        <div className="shell reference-index">
          {projects.length ? projects.map((project) => {
            const image = project.images.find((item) => item.isCover) ?? project.images[0]
            return <article key={project.id}><Link className="reference-index__media" href={`/referenser/${project.slug}`}><img src={image?.publicUrl ?? '/images/hero-secondary.webp'} alt={image?.altText ?? `${project.title} i ${project.location}`} width="1200" height="800" loading="lazy" decoding="async" /></Link><div className="reference-index__copy"><h2><Link href={`/referenser/${project.slug}`}>{project.title} <span>· {project.location}</span></Link></h2><p>{project.description}</p><Link className="reference-index__arrow" href={`/referenser/${project.slug}`} aria-label={`Öppna ${project.title}`}><ArrowIcon /></Link></div></article>
          }) : <div className="reference-empty"><h2>Inga projekt matchar sökningen.</h2><Link className="arrow-link" href="/referenser"><span>Visa alla referenser</span><ArrowIcon /></Link></div>}
        </div>
        {nextCursor ? <div className="shell reference-more"><Link href={queryHref(product, search, nextCursor)}>Visa fler projekt<ArrowIcon /></Link></div> : null}
      </section>
      <ContactBand />
    </main>
  )
}
