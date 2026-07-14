export function PageHero({ title, intro, image = '/images/combined-scene.webp' }: { title: string; intro?: string; image?: string }) {
  return (
    <section className="page-hero section-dark">
      <div className="shell page-hero__grid">
        <div className="page-hero__copy"><h1>{title}</h1>{intro ? <p>{intro}</p> : null}</div>
        <div className="page-hero__media"><img src={image} alt="BRIXX vädersäkrad uteservering" width="1600" height="900" fetchPriority="high" /></div>
      </div>
    </section>
  )
}
