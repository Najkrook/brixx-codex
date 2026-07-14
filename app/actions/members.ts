'use server'

import { revalidatePath } from 'next/cache'
import { verifyAdmin } from '@/lib/auth'
import { createSupabaseAdminClient } from '@/lib/supabase/admin'
import type { TeamRole } from '@/lib/types'
import type { MutationResult } from './references'

export async function inviteMember(input: { email: string; displayName: string; role: TeamRole }): Promise<MutationResult> {
  try {
    await verifyAdmin()
    const email = input.email.trim().toLowerCase()
    const displayName = input.displayName.trim()
    if (!/^\S+@\S+\.\S+$/.test(email) || !displayName || !['admin', 'editor'].includes(input.role)) throw new Error('Kontrollera namn, e-post och roll.')
    const admin = createSupabaseAdminClient()
    if (!admin) throw new Error('SUPABASE_SECRET_KEY saknas på servern.')
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '')
    const { data, error } = await admin.auth.admin.inviteUserByEmail(email, {
      data: { display_name: displayName },
      redirectTo: siteUrl ? `${siteUrl}/auth/callback?next=/team/reset-password` : undefined,
    })
    if (error || !data.user) throw error ?? new Error('Inbjudan kunde inte skapas.')
    const { error: profileError } = await admin.from('team_profiles').upsert({
      id: data.user.id,
      email,
      display_name: displayName,
      role: input.role,
      is_active: true,
    })
    if (profileError) throw profileError
    revalidatePath('/team/medlemmar')
    return { ok: true, data: undefined }
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'Inbjudan kunde inte skickas.' }
  }
}

export async function setMemberActive(memberId: string, isActive: boolean): Promise<MutationResult> {
  try {
    const actor = await verifyAdmin()
    if (memberId === actor.id && !isActive) throw new Error('Du kan inte inaktivera ditt eget konto.')
    const admin = createSupabaseAdminClient()
    if (!admin) throw new Error('SUPABASE_SECRET_KEY saknas på servern.')
    const { error } = await admin.from('team_profiles').update({ is_active: isActive }).eq('id', memberId)
    if (error) throw error
    if (isActive) await admin.auth.admin.updateUserById(memberId, { ban_duration: 'none' })
    else await admin.auth.admin.updateUserById(memberId, { ban_duration: '876000h' })
    revalidatePath('/team/medlemmar')
    return { ok: true, data: undefined }
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'Kontot kunde inte uppdateras.' }
  }
}
