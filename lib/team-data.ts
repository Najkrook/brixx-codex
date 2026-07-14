import 'server-only'

import { cache } from 'react'
import { requireAdmin, requireTeamMember } from './auth'
import { seedReferences } from './seed-data'
import { createSupabaseServerClient } from './supabase/server'
import type { ProductSlug, ReferenceProject, TeamProfile } from './types'

type ProjectRow = {
  id: number
  slug: string
  title: string
  location: string
  description: string | null
  status: ReferenceProject['status']
  featured_position: number | null
  published_at: string | null
  created_at: string
  updated_at: string
  created_by: string | null
  updated_by: string | null
  reference_images?: Array<{ id: number; project_id: number; storage_path: string; public_url: string; alt_text: string | null; sort_order: number; is_cover: boolean }>
  reference_project_products?: Array<{ product_slug: ProductSlug }>
}

const select = `id,slug,title,location,description,status,featured_position,published_at,created_at,updated_at,created_by,updated_by,
  reference_images(id,project_id,storage_path,public_url,alt_text,sort_order,is_cover),
  reference_project_products(product_slug)`

function mapProject(row: ProjectRow): ReferenceProject {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    location: row.location,
    description: row.description,
    status: row.status,
    featuredPosition: row.featured_position,
    publishedAt: row.published_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    createdBy: row.created_by,
    updatedBy: row.updated_by,
    images: (row.reference_images ?? []).toSorted((a, b) => a.sort_order - b.sort_order).map((image) => ({
      id: image.id,
      projectId: image.project_id,
      storagePath: image.storage_path,
      publicUrl: image.public_url,
      altText: image.alt_text,
      sortOrder: image.sort_order,
      isCover: image.is_cover,
    })),
    products: (row.reference_project_products ?? []).map((item) => item.product_slug),
  }
}

export async function getTeamReferences() {
  await requireTeamMember()
  const supabase = await createSupabaseServerClient()
  if (!supabase) return seedReferences
  const { data, error } = await supabase.from('reference_projects').select(select).order('updated_at', { ascending: false })
  if (error) throw new Error(`Kunde inte läsa teamets referenser: ${error.message}`)
  return ((data ?? []) as unknown as ProjectRow[]).map(mapProject)
}

export const getTeamReference = cache(async (id: number) => {
  await requireTeamMember()
  const supabase = await createSupabaseServerClient()
  if (!supabase) return seedReferences.find((project) => project.id === id) ?? null
  const { data, error } = await supabase.from('reference_projects').select(select).eq('id', id).maybeSingle()
  if (error) throw new Error(`Kunde inte läsa referensen: ${error.message}`)
  return data ? mapProject(data as unknown as ProjectRow) : null
})

export async function getTeamMembers(): Promise<TeamProfile[]> {
  await requireAdmin()
  const supabase = await createSupabaseServerClient()
  if (!supabase) {
    return [{ id: 'local-preview', email: 'team@brixx.se', displayName: 'BRIXX Team', role: 'admin', isActive: true, createdAt: new Date(0).toISOString() }]
  }
  const { data, error } = await supabase.from('team_profiles').select('id,email,display_name,role,is_active,created_at').order('display_name')
  if (error) throw new Error(`Kunde inte läsa teammedlemmar: ${error.message}`)
  return (data ?? []).map((row) => ({
    id: row.id,
    email: row.email,
    displayName: row.display_name,
    role: row.role,
    isActive: row.is_active,
    createdAt: row.created_at,
  }))
}
