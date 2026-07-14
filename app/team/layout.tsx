import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: { default: 'Team', template: '%s · BRIXX Team' },
  robots: { index: false, follow: false, nocache: true },
}

export default function TeamRootLayout({ children }: { children: React.ReactNode }) {
  return <div className="team-root">{children}</div>
}
