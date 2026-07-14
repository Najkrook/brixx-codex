import '@fontsource-variable/manrope'
import '@/src/styles.css'
import type { Metadata } from 'next'
import type { ReactNode } from 'react'

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://brixx.se'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: 'BRIXX Europe AB — vädersäkrade uteserveringar', template: '%s | BRIXX' },
  description: 'Solskydd, vindskydd och värme för hotell, restauranger och caféer.',
  openGraph: { type: 'website', locale: 'sv_SE', siteName: 'BRIXX Europe AB', images: ['/images/hero-current.webp'] },
}

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <html lang="sv"><body>{children}</body></html>
}
