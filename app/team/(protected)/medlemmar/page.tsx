import { MemberManager } from '@/components/team/MemberManager'
import { getTeamMembers } from '@/lib/team-data'

export const metadata = { title: 'Medlemmar' }

export default async function MembersPage() {
  const members = await getTeamMembers()
  return <main className="team-page"><header className="team-page-heading"><div><p className="team-eyebrow">Administration</p><h1>Teammedlemmar.</h1><p>Bjud in kollegor och styr vilka konton som har åtkomst.</p></div></header><MemberManager members={members} /></main>
}
