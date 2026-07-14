import { ContactForm } from '@/components/ContactForm'
import { PageHero } from '@/components/PageHero'

export default function ContactPage() {
  return <main><PageHero title="Berätta om platsen ni vill skapa." intro="Oavsett om ni driver restaurang, hotell eller en annan offentlig miljö får ni en engagerad partner som förstår behoven och tar lösningen hela vägen." image="/images/page-hotel-flora.webp" /><section className="contact-page section-light"><div className="shell contact-page__grid"><div className="contact-page__details"><h2>Vi ser fram emot att höra från er.</h2><div><span>Telefon</span><a href="tel:+46708500000">0708 – 500 000</a></div><div><span>E-post</span><a href="mailto:info@brixx.se">info@brixx.se</a></div><div><span>Kontor</span><address>BRIXX Europe AB<br />Dockplatsen 1<br />211 19 Malmö</address></div><div><span>Leveransmottagning</span><address>BRIXX Europe AB<br />Lodgatan 17<br />211 24 Malmö</address></div></div><ContactForm /></div></section></main>
}
