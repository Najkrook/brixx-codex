import { redirect } from 'next/navigation'
import { AuthForm } from '@/components/team/AuthForm'
import { getCurrentTeamProfile } from '@/lib/auth'

export const metadata = { title: 'Logga in' }

export default async function TeamLoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams
  const profile = await getCurrentTeamProfile()
  if (profile && profile.id !== 'local-preview') redirect('/team')
  return <main className="team-auth"><section className="team-auth__panel"><img src="/images/brixx-logo-white.png" width="190" height="60" alt="BRIXX" /><p className="team-eyebrow">Teamyta</p><h1>Välkommen tillbaka.</h1><p>Logga in för att publicera och hantera referensprojekt.</p>{error ? <p className="form-message form-message--error" role="alert">Länken är ogiltig eller har gått ut. Begär en ny återställningslänk.</p> : null}<AuthForm mode="login" /></section><aside className="team-auth__visual" aria-hidden="true"><img src="/images/hero-waterfront.webp" alt="" /></aside></main>
}
