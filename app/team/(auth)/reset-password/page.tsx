import { AuthForm } from '@/components/team/AuthForm'

export const metadata = { title: 'Nytt lösenord' }

export default function ResetPasswordPage() {
  return <main className="team-auth team-auth--single"><section className="team-auth__panel"><img src="/images/brixx-logo-white.png" width="190" height="60" alt="BRIXX" /><p className="team-eyebrow">Teamyta</p><h1>Välj nytt lösenord.</h1><p>Använd minst tio tecken och gärna en unik lösenfras.</p><AuthForm mode="reset" /></section></main>
}
