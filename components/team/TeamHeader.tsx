import Link from 'next/link'
import { LogOut } from 'lucide-react'
import { signOut } from '@/app/actions/auth'
import type { TeamProfile } from '@/lib/types'

export function TeamHeader({ profile }: { profile: TeamProfile }) {
  return (
    <header className="team-header">
      <Link className="team-header__logo" href="/team" aria-label="BRIXX Team"><img src="/images/brixx-logo-white.png" width="154" height="49" alt="BRIXX" /></Link>
      <nav aria-label="Teammeny">
        <Link href="/team">Referenser</Link>
        {profile.role === 'admin' ? <Link href="/team/medlemmar">Medlemmar</Link> : null}
        <form action={signOut}><button type="submit"><LogOut size={16} /> Logga ut</button></form>
      </nav>
    </header>
  )
}
