import { ContactBand } from './ContactBand'
import { ArrowLink } from './LinkStyles'
import { PageHero } from './PageHero'
import { heaterModels, parasolModels } from '@/lib/site-data'

type ProductType = 'parasoller' | 'vindskydd' | 'varmare'

const productPages: Record<ProductType, { title: string; intro: string; image: string }> = {
  parasoller: { title: 'Parasoller som står kvar när vädret vänder.', intro: 'Bahama kombinerar genomarbetad design med dokumenterad vindtålighet och ett ovanligt brett utbud av storlekar och tillval.', image: '/images/hero-current.webp' },
  vindskydd: { title: 'Vindskydd som bevarar utsikten.', intro: 'ClickitUp ger ett effektivt, höj- och sänkbart skydd mot vind med en nästintill glasklar vy och en enkel halvautomatisk funktion.', image: '/images/page-escama.webp' },
  varmare: { title: 'Värme för en längre och behagligare säsong.', intro: 'Fiesta erbjuder effektiva och driftsäkra stolpvärmare för biogas eller propan, utvecklade för professionella miljöer.', image: '/images/solution-parasols.jpg' },
}

export function ProductPage({ type }: { type: ProductType }) {
  const page = productPages[type]
  return <main><PageHero title={page.title} intro={page.intro} image={page.image} />{type === 'parasoller' ? <ParasolContent /> : null}{type === 'vindskydd' ? <WindContent /> : null}{type === 'varmare' ? <HeaterContent /> : null}<ContactBand /></main>
}

function ParasolContent() {
  return <section className="content-section section-light"><div className="shell split-intro"><h2>Närmare 80 modeller. Ett förslag som passar er plats.</h2><div><p>Bahama-parasoller kan beställas med fot ovan mark, stålfot för trädäck eller ingjutningshylsa för betong. Tillval omfattar bland annat belysning, kvartsvärme, högtalare, tv, wi-fi, USB, Cat 7, hängrännor och sidovindsskydd.</p><p>Textilierna är hållbara, vattenbeständiga och certifierade enligt OEKO-TEX 100, klass 1.</p></div></div><div className="shell model-list">{parasolModels.map((model) => <article key={model.name}><h3>{model.name}</h3><span>Vindtålighet {model.wind}</span><p>{model.note}</p><ArrowLink href="/kontakt">Fråga om modellen</ArrowLink></article>)}</div></section>
}

function WindContent() {
  return <section className="content-section section-light"><div className="shell split-intro"><h2>Ett flexibelt skydd med enkel funktion.</h2><div><p>ClickitUp höjs med ett lätt tryck på den innersta glassektionen. Den integrerade gasfjädermekanismen hjälper sektionen upp och låser den i sitt övre läge. När vinden mojnar dras glaset enkelt tillbaka.</p><p>Systemet passar uteserveringar, torg, terrasser och gemensamma gårdsmiljöer där komfort och fri sikt är lika viktiga.</p></div></div><div className="shell detail-feature"><img src="/images/page-escama.webp" alt="ClickitUp vindskydd på restaurang Escama i Malmö" width="1200" height="900" loading="lazy" /><div><h3>Tre lägen, samma rena uttryck.</h3><p>Fast låg sektion, kombinerad sektion eller fullt upphöjt skydd. Vi måttanpassar linjer, hörn och infästning efter platsen.</p><ArrowLink href="/kontakt">Planera ert vindskydd</ArrowLink></div></div></section>
}

function HeaterContent() {
  return <section className="content-section section-light"><div className="shell split-intro"><h2>Biogas eller propan — rätt effekt på rätt plats.</h2><div><p>Fiesta-värmarna är utvecklade av Clifton Engineering och kan levereras som tak- eller vägghängda lösningar eller på stolpe. Biogasmodellerna är CE-märkta för biogasdrift.</p><p>Vi hjälper er att välja effekt, placering och utförande utifrån yta, vindläge och önskad drift.</p></div></div><div className="shell heater-layout"><div className="heater-layout__image"><img src="/images/product-heater.png" alt="Fiesta terrassvärmare" width="900" height="1600" loading="lazy" /></div><div className="heater-layout__list">{heaterModels.map((model) => <div key={model}><span>{model}</span><ArrowLink href="/kontakt">Förfrågan</ArrowLink></div>)}</div></div></section>
}
