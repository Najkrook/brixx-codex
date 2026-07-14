import Link from 'next/link'
import { navigation } from '@/lib/site-data'

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="shell">
        <div className="site-footer__top">
          <Link className="site-footer__logo" href="/" aria-label="BRIXX startsida"><img src="/images/brixx-logo-white.png" alt="BRIXX Europe AB" width="260" height="82" /></Link>
          <nav className="site-footer__nav" aria-label="Sidfotsmeny">{navigation.map((item) => <Link key={item.href} href={item.href}>{item.label}</Link>)}</nav>
          <address>Dockplatsen 1, 211 19 Malmö</address>
          <a className="text-link" href="https://instagram.com/brixx_uteserveringar" target="_blank" rel="noreferrer">Instagram</a>
        </div>
        <div className="site-footer__bottom">
          <span>© 2026 BRIXX Europe AB</span>
          <Link href="/integritet">Integritet</Link>
          <Link className="team-footer-link" href="/team/login" rel="nofollow">Team</Link>
        </div>
      </div>
    </footer>
  )
}
