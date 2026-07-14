import { ArrowIcon } from '@/components/ArrowIcon'
import { ContactBand } from '@/components/ContactBand'
import { ArrowLink } from '@/components/LinkStyles'
import { PageHero } from '@/components/PageHero'
import { solutions } from '@/lib/site-data'

const stages = [
  ['01', 'Platsanalys', 'Vi mäter, läser av väderläget och förstår hur ytan används under en vanlig arbetsdag.'],
  ['02', 'Förslag & ritning', 'Ni får en tydlig helhet med rätt produkter, mått, färger, infästning och relevanta tillval.'],
  ['03', 'Leverans', 'Vi samordnar leveransen och ser till att rätt produkter och underlag når er enligt plan.'],
  ['04', 'Service', 'Efter leveransen finns vi kvar för produktfrågor, underhåll, reservdelar och nya behov.'],
]

export default function SolutionsPage() {
  return <main><PageHero title="Från utsatt yta till användbar uteservering." intro="Vi projekterar hela miljön runt gästen — med solskydd, vindskydd och värme som fungerar tillsammans." /><section className="content-section section-light"><div className="shell content-heading"><h2>En partner genom hela projektet.</h2><p>BRIXX kombinerar platsanalys, produktkunskap och praktisk erfarenhet. Det ger färre gränsdragningar, tydligare beslut och en lösning som är genomförbar från början.</p></div><ol className="shell stage-list">{stages.map(([number, title, copy]) => <li key={number}><span className="stage-list__number">{number}</span><h3>{title}</h3><p>{copy}</p><ArrowIcon /></li>)}</ol></section><section className="content-section section-dark"><div className="shell content-heading"><h2>Tre kompetenser. En sammanhållen miljö.</h2><p>Varje del går att använda separat. Den största effekten kommer när vi planerar dem som ett system.</p></div><div className="shell feature-strips">{solutions.map((solution) => <article key={solution.title}><img src={solution.image} alt={`${solution.title} från BRIXX`} width="960" height="640" loading="lazy" /><div><h3>{solution.title}</h3><p>{solution.description}</p><ArrowLink href={solution.href}>{solution.link}</ArrowLink></div></article>)}</div></section><ContactBand /></main>
}
