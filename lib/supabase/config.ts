const placeholderPattern = /your-project|replace_me/i

export function isSupabaseConfigured() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? ''
  return Boolean(url && key && !placeholderPattern.test(url) && !placeholderPattern.test(key))
}

export function getSupabasePublicConfig() {
  if (!isSupabaseConfigured()) return null
  return {
    url: process.env.NEXT_PUBLIC_SUPABASE_URL as string,
    key: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY as string,
  }
}
