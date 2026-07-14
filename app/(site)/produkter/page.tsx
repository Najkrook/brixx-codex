import { ContactBand } from '@/components/ContactBand'
import { ArrowLink } from '@/components/LinkStyles'
import { PageHero } from '@/components/PageHero'
import { solutions } from '@/lib/site-data'

export default function ProductsPage() {
  return <main><PageHero title="Produkter valda för professionell vardag." intro="Beprövade system från Bahama, ClickitUp och Fiesta — valda för sin funktion, hållbarhet och form." image="/images/page-kallbadhus.webp" /><section className="content-section section-light"><div className="shell content-heading"><h2>Byggstenarna i en vädersäkrad miljö.</h2><p>Vi hjälper er att välja modell, storlek, infästning, färg och tillval. Sortimentet är brett, men rekommendationen ska vara enkel att förstå.</p></div><div className="shell product-index">{solutions.map((solution, index) => <article key={solution.title}><span className="product-index__number">0{index + 1}</span><img src={solution.image} alt={`${solution.title} för uteserveringar`} width="960" height="640" loading="lazy" /><div><h2>{solution.title}</h2><p>{solution.description}</p><ArrowLink href={solution.href}>{solution.link}</ArrowLink></div></article>)}</div></section><ContactBand /></main>
}
