import { ContactBand } from '@/components/ContactBand'
import { PageHero } from '@/components/PageHero'

const reasons = [
  ['Erfarenhet & expertis', 'Lång erfarenhet av projektering och produktval för professionella utemiljöer. Vi vet vad som håller — och vad som inte gör det.'],
  ['Kundanpassade lösningar', 'Varje projekt formas efter yta, drift, uttryck och budget. Inget standardpaket behöver styra platsen.'],
  ['Kvalitet & trygghet', 'Vi arbetar med beprövade produkter och hjälper er från idé till en genomtänkt, leveransklar lösning.'],
  ['Snabb service & uppföljning', 'Eget lager ger kortare ledtider, och vi finns kvar för service, justeringar och nya behov.'],
]

export default function AboutPage() {
  return <main><PageHero title="Smarta, sköna utemiljöer med omtanke och erfarenhet." intro="BRIXX är specialister på solskydd, vindskydd och värmelösningar för hotell, restauranger och caféer." image="/images/bahama-scene.webp" /><section className="content-section section-light"><div className="shell story-grid"><div><h2>Byggstenar för miljöer som håller.</h2></div><div><p>Sedan 1996 har vi skapat kontinentalt klimat och sol- och vindskydd på nordiska uteserveringar. Med lång kunskap och passion bygger vi trygga, funktionella och estetiskt tilltalande miljöer som gör skillnad — både för gästen och verksamheten.</p><p>Namnet BRIXX är inspirerat av ordet <em>bricks</em>. Det speglar vår grundidé: genomtänkta, hållbara och flexibla lösningar där varje del är viktig för helheten.</p></div></div><div className="shell reason-list">{reasons.map(([title, copy], index) => <article key={title}><span>0{index + 1}</span><h3>{title}</h3><p>{copy}</p></article>)}</div></section><section className="about-image-break"><img src="/images/combined-scene.webp" alt="Komplett BRIXX uteservering med parasoller, vindskydd och värme" width="1920" height="1080" loading="lazy" /></section><ContactBand /></main>
}
