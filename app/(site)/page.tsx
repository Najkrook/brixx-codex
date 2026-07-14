import Link from 'next/link'
import { ArrowIcon } from '@/components/ArrowIcon'
import { ContactBand } from '@/components/ContactBand'
import { ArrowLink, PrimaryButton } from '@/components/LinkStyles'
import { getFeaturedReferences } from '@/lib/references'
import { solutions } from '@/lib/site-data'

const processSteps = ['Platsanalys', 'Förslag & ritning', 'Leverans', 'Service']
const proofLines = ['Erfarenhet & expertis', 'Kundanpassade lösningar', 'Snabb leverans från eget lager', 'Service även efter leverans']

export default async function HomePage() {
  const projects = await getFeaturedReferences()
  return (
    <main>
      <section className="home-hero">
        <img className="home-hero__image" src="/images/hero-current.webp" alt="Elegant uteservering med Bahama-parasoller vid vattnet" width="1920" height="1080" fetchPriority="high" />
        <div className="home-hero__edge" aria-hidden="true" />
        <div className="shell home-hero__content">
          <h1>Vädersäkrade uteserveringar. Byggda för fler bra dagar.</h1>
          <p>Sedan 1996 hjälper vi hotell, restauranger och caféer att förlänga säsongen med genomtänkta lösningar för sol, vind och värme.</p>
          <div className="home-hero__actions"><PrimaryButton href="/kontakt">Boka rådgivning</PrimaryButton><PrimaryButton href="/referenser" variant="outline">Se våra projekt</PrimaryButton></div>
        </div>
      </section>
      <section id="process" className="process-section section-light">
        <div className="shell process-section__main">
          <div className="process-section__copy"><h2>En partner.<br />Hela vägen.</h2><p>Från första platsanalys till produktval, leverans och långsiktig service hjälper vi er genom hela processen. Ni får en lösning som fungerar i vardagen — och håller över tid.</p><ArrowLink href="/losningar">Så arbetar vi</ArrowLink></div>
          <div className="process-section__media"><img src="/images/combined-scene.webp" alt="Färdig vädersäkrad restaurangmiljö med parasoller och vindskydd" width="1600" height="900" loading="lazy" decoding="async" /></div>
        </div>
        <ol className="shell process-rail">{processSteps.map((step, index) => <li key={step}><span className="process-rail__number">{String(index + 1).padStart(2, '0')}</span><span>{step}</span>{index < processSteps.length - 1 ? <ArrowIcon /> : null}</li>)}</ol>
      </section>
      <section className="solutions-section section-dark">
        <div className="shell solutions-section__intro"><h2>Tre delar. En bättre uteservering.</h2><p>Vi kombinerar solskydd, vindskydd och värme till en sammanhållen miljö — anpassad efter platsen, driften och gästens upplevelse.</p></div>
        <div className="shell solution-rail">{solutions.map((solution, index) => <article className={`solution-panel solution-panel--${index + 1}`} key={solution.title}><Link className="solution-panel__media" href={solution.href} aria-label={solution.link}><img src={solution.image} alt={`${solution.title} från BRIXX`} width="900" height="760" loading="lazy" decoding="async" /></Link><div className="solution-panel__copy"><h3>{solution.title}</h3><p>{solution.description}</p><ArrowLink href={solution.href}>{solution.link}</ArrowLink></div></article>)}</div>
      </section>
      <section className="projects-section section-light">
        <div className="shell"><div className="projects-section__intro"><h2>Projekt som håller i verkligheten.</h2><p>Varje plats har sina förutsättningar. Här är några miljöer där rätt kombination av parasoll, vindskydd och värme har skapat en mer användbar uteservering.</p></div>
          <div className="project-editorial">{projects.map((project, index) => { const image = project.images.find((item) => item.isCover) ?? project.images[0]; return <article className={`project-tile project-tile--${index + 1}`} key={project.id}><Link href={`/referenser/${project.slug}`} className="project-tile__media" aria-label={`Se projektet ${project.title}`}><img src={image?.publicUrl ?? '/images/hero-secondary.webp'} alt={image?.altText ?? `${project.title} i ${project.location}`} width="960" height="640" loading="lazy" decoding="async" /></Link><h3>{project.title} <span>· {project.location}</span></h3><p>{project.description}</p></article> })}</div>
          <ArrowLink href="/referenser" className="projects-section__link">Se alla referensprojekt</ArrowLink>
        </div>
      </section>
      <section className="about-band"><div className="shell about-band__grid"><div className="about-band__copy"><h2>30 år av sköna utemiljöer.</h2><p>Sedan 1996 har BRIXX hjälpt hotell, restauranger och caféer att skapa trygga, funktionella och estetiskt genomtänkta utemiljöer. Vår styrka är helheten — och kunskapen om vad som faktiskt håller i nordiskt väder.</p><ul className="proof-list">{proofLines.map((line) => <li key={line}><span>{line}</span><ArrowIcon /></li>)}</ul><ArrowLink href="/om-brixx">Läs mer om BRIXX</ArrowLink></div><div className="about-band__media"><img src="/images/bahama-scene.webp" alt="Detalj av Bahama-parasoll med integrerad värme" width="1080" height="1080" loading="lazy" decoding="async" /></div></div></section>
      <ContactBand />
    </main>
  )
}
