'use server'

import { redirect } from 'next/navigation'
import { createSupabaseServerClient } from '@/lib/supabase/server'

export type AuthActionState = { error?: string; success?: string }

function field(formData: FormData, name: string) {
  return String(formData.get(name) ?? '').trim()
}

export async function login(_: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const supabase = await createSupabaseServerClient()
  if (!supabase) return { error: 'Inloggningen är inte konfigurerad ännu.' }
  const email = field(formData, 'email')
  const password = field(formData, 'password')
  if (!email || !password) return { error: 'Fyll i e-postadress och lösenord.' }
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error || !data.user) return { error: 'Fel e-postadress eller lösenord.' }
  const { data: profile } = await supabase.from('team_profiles').select('is_active').eq('id', data.user.id).maybeSingle()
  if (!profile?.is_active) {
    await supabase.auth.signOut()
    return { error: 'Kontot saknar aktiv åtkomst. Kontakta en administratör.' }
  }
  redirect('/team')
}

export async function signOut() {
  const supabase = await createSupabaseServerClient()
  await supabase?.auth.signOut()
  redirect('/team/login')
}

export async function requestPasswordReset(_: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const supabase = await createSupabaseServerClient()
  if (!supabase) return { error: 'Lösenordsåterställning är inte konfigurerad ännu.' }
  const email = field(formData, 'email')
  if (!email) return { error: 'Fyll i din e-postadress.' }
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') || 'http://localhost:3000'
  const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${siteUrl}/auth/callback?next=/team/reset-password` })
  if (error) return { error: 'Återställningslänken kunde inte skickas. Försök igen.' }
  return { success: 'Om adressen finns hos oss har en återställningslänk skickats.' }
}

export async function updatePassword(_: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const supabase = await createSupabaseServerClient()
  if (!supabase) return { error: 'Inloggningen är inte konfigurerad ännu.' }
  const password = field(formData, 'password')
  if (password.length < 10) return { error: 'Lösenordet måste vara minst 10 tecken.' }
  const { error } = await supabase.auth.updateUser({ password })
  if (error) return { error: 'Lösenordet kunde inte uppdateras. Öppna länken i mejlet igen.' }
  return { success: 'Lösenordet är uppdaterat. Du kan nu fortsätta till teamytan.' }
}
