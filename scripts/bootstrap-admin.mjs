import { createClient } from '@supabase/supabase-js'

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const secret = process.env.SUPABASE_SECRET_KEY
const email = process.env.BOOTSTRAP_ADMIN_EMAIL
const displayName = process.env.BOOTSTRAP_ADMIN_NAME ?? 'BRIXX Admin'
const redirectTo = `${process.env.NEXT_PUBLIC_SITE_URL ?? 'http://127.0.0.1:3000'}/auth/callback?next=/team/reset-password`

if (!url || !secret || !email) {
  throw new Error('NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SECRET_KEY och BOOTSTRAP_ADMIN_EMAIL måste vara satta.')
}

const supabase = createClient(url, secret, { auth: { autoRefreshToken: false, persistSession: false } })
const { data, error } = await supabase.auth.admin.inviteUserByEmail(email, { redirectTo, data: { display_name: displayName } })
if (error) throw error

const { error: profileError } = await supabase.from('team_profiles').upsert({ id: data.user.id, email, display_name: displayName, role: 'admin', is_active: true })
if (profileError) throw profileError

console.log(`Administratörsinbjudan skickad till ${email}.`)
