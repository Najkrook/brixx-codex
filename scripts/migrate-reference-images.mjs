import { readFile } from 'node:fs/promises'
import { extname, join } from 'node:path'
import { createClient } from '@supabase/supabase-js'

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const secret = process.env.SUPABASE_SECRET_KEY
if (!url || !secret) throw new Error('NEXT_PUBLIC_SUPABASE_URL och SUPABASE_SECRET_KEY måste vara satta.')

const images = [
  { projectId: 1, filename: 'project-lighthouse.webp' },
  { projectId: 2, filename: 'project-smygehus.webp' },
  { projectId: 3, filename: 'project-kavlinge.webp' },
  { projectId: 4, filename: 'page-escama.webp' },
  { projectId: 5, filename: 'page-kallbadhus.webp' },
  { projectId: 6, filename: 'page-hotel-flora.webp' },
]

const supabase = createClient(url, secret, { auth: { autoRefreshToken: false, persistSession: false } })
for (const image of images) {
  const storagePath = `seed/${image.filename}`
  const bytes = await readFile(join(process.cwd(), 'public', 'images', image.filename))
  const extension = extname(image.filename).slice(1)
  const { error: uploadError } = await supabase.storage.from('reference-images').upload(storagePath, bytes, {
    contentType: `image/${extension === 'jpg' ? 'jpeg' : extension}`,
    cacheControl: '31536000',
    upsert: true,
  })
  if (uploadError) throw uploadError
  const { data } = supabase.storage.from('reference-images').getPublicUrl(storagePath)
  const { error: updateError } = await supabase.from('reference_images').update({ public_url: data.publicUrl }).eq('project_id', image.projectId).eq('storage_path', storagePath)
  if (updateError) throw updateError
  console.log(`Migrerade ${image.filename}`)
}
