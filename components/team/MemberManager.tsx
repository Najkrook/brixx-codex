'use client'

import { useState } from 'react'
import { LoaderCircle, UserPlus } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { inviteMember, setMemberActive } from '@/app/actions/members'
import type { TeamProfile, TeamRole } from '@/lib/types'

export function MemberManager({ members }: { members: TeamProfile[] }) {
  const router = useRouter()
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState('')

  async function invite(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPending(true)
    setMessage('')
    const form = new FormData(event.currentTarget)
    const result = await inviteMember({ email: String(form.get('email') ?? ''), displayName: String(form.get('displayName') ?? ''), role: String(form.get('role') ?? 'editor') as TeamRole })
    setMessage(result.ok ? 'Inbjudan är skickad.' : result.error)
    if (result.ok) event.currentTarget.reset()
    setPending(false)
    router.refresh()
  }

  async function toggle(member: TeamProfile) {
    setPending(true)
    setMessage('')
    const result = await setMemberActive(member.id, !member.isActive)
    setMessage(result.ok ? `${member.displayName} är ${member.isActive ? 'inaktiverad' : 'aktiverad'}.` : result.error)
    setPending(false)
    router.refresh()
  }

  return <div className="team-members"><section className="team-upload-card"><div className="team-section-heading"><div><span>01</span><h2>Bjud in medlem</h2></div></div><form className="team-invite-form" onSubmit={invite}><label>Namn<input name="displayName" required maxLength={100} /></label><label>E-post<input name="email" type="email" required /></label><label>Roll<select name="role" defaultValue="editor"><option value="editor">Redaktör</option><option value="admin">Administratör</option></select></label><button className="team-primary-button" disabled={pending} type="submit">{pending ? <LoaderCircle className="spin" size={18} /> : <UserPlus size={18} />}Skicka inbjudan</button></form>{message ? <p className="form-message" role="status">{message}</p> : null}</section><section className="team-member-list"><div className="team-projects__heading"><h2>Teammedlemmar</h2><span>{members.length} personer</span></div>{members.map((member) => <article key={member.id}><div className="team-member-avatar">{member.displayName.slice(0, 2).toUpperCase()}</div><div><h3>{member.displayName}</h3><p>{member.email}</p></div><span>{member.role === 'admin' ? 'Administratör' : 'Redaktör'}</span><button type="button" onClick={() => toggle(member)} disabled={pending || member.id === 'local-preview'}>{member.isActive ? 'Inaktivera' : 'Aktivera'}</button></article>)}</section></div>
}
