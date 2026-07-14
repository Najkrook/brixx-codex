import { TeamHeader } from '@/components/team/TeamHeader'
import { requireTeamMember } from '@/lib/auth'

export default async function ProtectedTeamLayout({ children }: { children: React.ReactNode }) {
  const profile = await requireTeamMember()
  return <div className="team-shell"><TeamHeader profile={profile} />{children}</div>
}
