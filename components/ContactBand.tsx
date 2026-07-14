import { PrimaryButton } from './LinkStyles'

export function ContactBand() {
  return (
    <section className="contact-band section-dark">
      <div className="shell contact-band__inner">
        <div><h2>Redo för fler bra dagar?</h2><p>Berätta om platsen, behoven och säsongen ni vill skapa. Vi hjälper er vidare.</p></div>
        <PrimaryButton href="/kontakt">Starta ert projekt</PrimaryButton>
        <div className="contact-band__details"><a href="tel:+46708500000">0708 – 500 000</a><a href="mailto:info@brixx.se">info@brixx.se</a></div>
      </div>
    </section>
  )
}
