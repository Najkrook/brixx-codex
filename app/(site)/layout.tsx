import type { ReactNode } from 'react'
import { SiteFooter } from '@/components/SiteFooter'
import { SiteHeader } from '@/components/SiteHeader'

export default function SiteLayout({ children }: { children: ReactNode }) {
  return <><a className="skip-link" href="#main-content">Hoppa till innehåll</a><SiteHeader /><div id="main-content">{children}</div><SiteFooter /></>
}
