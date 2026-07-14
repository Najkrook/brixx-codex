import { AuthForm } from '@/components/team/AuthForm'

export const metadata = { title: 'Återställ lösenord' }

export default function ForgotPasswordPage() {
  return <main className="team-auth team-auth--single"><section className="team-auth__panel"><img src="/images/brixx-logo-white.png" width="190" height="60" alt="BRIXX" /><p className="team-eyebrow">Teamyta</p><h1>Återställ lösenord.</h1><p>Ange din e-postadress så skickar vi en säker återställningslänk.</p><AuthForm mode="forgot" /></section></main>
}
