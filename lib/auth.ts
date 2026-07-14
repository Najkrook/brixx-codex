import 'server-only'

import { cache } from 'react'
import { redirect } from 'next/navigation'
import { isSupabaseConfigured } from './supabase/config'
import { createSupabaseServerClient } from './supabase/server'
import type { TeamProfile } from './types'

type ProfileRow = {
  id: string
  email: string
  display_name: string
  role: TeamProfile['role']
  is_active: boolean
  created_at: string
}

function mapProfile(profile: ProfileRow): TeamProfile {
  return {
    id: profile.id,
    email: profile.email,
    displayName: profile.display_name,
    role: profile.role,
    isActive: profile.is_active,
    createdAt: profile.created_at,
  }
}

const localPreviewProfile: TeamProfile = {
  id: 'local-preview',
  email: 'team@brixx.se',
  displayName: 'BRIXX Team',
  role: 'admin',
  isActive: true,
  createdAt: new Date(0).toISOString(),
}

export const getCurrentTeamProfile = cache(async (): Promise<TeamProfile | null> => {
  if (!isSupabaseConfigured()) {
    return process.env.NODE_ENV === 'development' ? localPreviewProfile : null
  }

  const supabase = await createSupabaseServerClient()
  if (!supabase) return null
  const { data: authData } = await supabase.auth.getUser()
  if (!authData.user) return null
  const { data, error } = await supabase
    .from('team_profiles')
    .select('id,email,display_name,role,is_active,created_at')
    .eq('id', authData.user.id)
    .maybeSingle()
  if (error || !data || !data.is_active) return null
  return mapProfile(data as ProfileRow)
})

export async function requireTeamMember() {
  const profile = await getCurrentTeamProfile()
  if (!profile?.isActive) redirect('/team/login')
  return profile
}

export async function requireAdmin() {
  const profile = await requireTeamMember()
  if (profile.role !== 'admin') redirect('/team')
  return profile
}

export async function verifyTeamMember() {
  const profile = await getCurrentTeamProfile()
  if (!profile?.isActive || profile.id === 'local-preview') {
    throw new Error(profile?.id === 'local-preview' ? 'Anslut Supabase för att publicera.' : 'Du saknar behörighet.')
  }
  return profile
}

export async function verifyAdmin() {
  const profile = await verifyTeamMember()
  if (profile.role !== 'admin') throw new Error('Endast administratörer får utföra den här åtgärden.')
  return profile
}
