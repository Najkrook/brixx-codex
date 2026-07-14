import 'server-only'

import { cache } from 'react'
import { seedReferences } from './seed-data'
import type { ProductSlug, ReferenceFilters, ReferencePageResult, ReferenceProject } from './types'
import { productSlugs } from './types'
import { createSupabaseServerClient } from './supabase/server'

type DbProject = {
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
  reference_images?: Array<{
    id: number
    project_id: number
    storage_path: string
    public_url: string
    alt_text: string | null
    sort_order: number
    is_cover: boolean
  }>
  reference_project_products?: Array<{ product_slug: ProductSlug }>
}

function mapProject(project: DbProject): ReferenceProject {
  return {
    id: project.id,
    slug: project.slug,
    title: project.title,
    location: project.location,
    description: project.description,
    status: project.status,
    featuredPosition: project.featured_position,
    publishedAt: project.published_at,
    createdAt: project.created_at,
    updatedAt: project.updated_at,
    createdBy: project.created_by,
    updatedBy: project.updated_by,
    images: (project.reference_images ?? [])
      .toSorted((a, b) => a.sort_order - b.sort_order)
      .map((image) => ({
        id: image.id,
        projectId: image.project_id,
        storagePath: image.storage_path,
        publicUrl: image.public_url,
        altText: image.alt_text,
        sortOrder: image.sort_order,
        isCover: image.is_cover,
      })),
    products: (project.reference_project_products ?? []).map((item) => item.product_slug),
  }
}

const projectSelect = `
  id, slug, title, location, description, status, featured_position,
  published_at, created_at, updated_at, created_by, updated_by,
  reference_images (id, project_id, storage_path, public_url, alt_text, sort_order, is_cover),
  reference_project_products (product_slug)
`

function sanitizeSearch(value: string) {
  return value.replace(/[%_,().]/g, ' ').trim().slice(0, 80)
}

function encodeCursor(project: ReferenceProject) {
  return Buffer.from(`${project.publishedAt}|${project.id}`, 'utf8').toString('base64url')
}

function decodeCursor(cursor?: string) {
  if (!cursor) return null
  try {
    const [publishedAt, id] = Buffer.from(cursor, 'base64url').toString('utf8').split('|')
    const numericId = Number(id)
    return publishedAt && Number.isFinite(numericId) ? { publishedAt, id: numericId } : null
  } catch {
    return null
  }
}

function filterSeedProjects(filters: ReferenceFilters): ReferencePageResult {
  const limit = Math.min(Math.max(filters.limit ?? 6, 1), 24)
  const search = sanitizeSearch(filters.search ?? '').toLocaleLowerCase('sv')
  const cursor = decodeCursor(filters.cursor)
  let projects = seedReferences.filter((project) => project.status === 'published')
  if (filters.product && filters.product !== 'alla') projects = projects.filter((project) => project.products.includes(filters.product as ProductSlug))
  if (search) projects = projects.filter((project) => `${project.title} ${project.location}`.toLocaleLowerCase('sv').includes(search))
  projects = projects.toSorted((a, b) => `${b.publishedAt}|${b.id}`.localeCompare(`${a.publishedAt}|${a.id}`))
  if (cursor) {
    projects = projects.filter((project) => {
      if (!project.publishedAt) return false
      return project.publishedAt < cursor.publishedAt || (project.publishedAt === cursor.publishedAt && project.id < cursor.id)
    })
  }
  const page = projects.slice(0, limit)
  return { projects: page, nextCursor: projects.length > limit && page.length ? encodeCursor(page.at(-1) as ReferenceProject) : null }
}

export async function getPublishedReferences(filters: ReferenceFilters = {}): Promise<ReferencePageResult> {
  const supabase = await createSupabaseServerClient()
  if (!supabase) return filterSeedProjects(filters)
  const limit = Math.min(Math.max(filters.limit ?? 6, 1), 24)
  const cursor = decodeCursor(filters.cursor)
  let query = supabase
    .from('reference_projects')
    .select(projectSelect)
    .eq('status', 'published')
    .order('published_at', { ascending: false })
    .order('id', { ascending: false })
    .limit(limit + 1)

  const search = sanitizeSearch(filters.search ?? '')
  if (search) query = query.or(`title.ilike.%${search}%,location.ilike.%${search}%`)
  if (cursor) query = query.or(`published_at.lt.${cursor.publishedAt},and(published_at.eq.${cursor.publishedAt},id.lt.${cursor.id})`)
  if (filters.product && productSlugs.includes(filters.product as ProductSlug)) {
    const { data: productProjects, error: productError } = await supabase
      .from('reference_project_products')
      .select('project_id')
      .eq('product_slug', filters.product)
    if (productError) throw new Error(`Kunde inte filtrera referenser: ${productError.message}`)
    const projectIds = (productProjects ?? []).map((item) => item.project_id)
    if (!projectIds.length) return { projects: [], nextCursor: null }
    query = query.in('id', projectIds)
  }

  const { data, error } = await query
  if (error) throw new Error(`Kunde inte läsa referenser: ${error.message}`)
  const projects = ((data ?? []) as unknown as DbProject[]).map(mapProject)
  const page = projects.slice(0, limit)
  return { projects: page, nextCursor: projects.length > limit && page.length ? encodeCursor(page.at(-1) as ReferenceProject) : null }
}

export const getReferenceBySlug = cache(async (slug: string): Promise<ReferenceProject | null> => {
  const supabase = await createSupabaseServerClient()
  if (!supabase) return seedReferences.find((project) => project.slug === slug && project.status === 'published') ?? null
  const { data, error } = await supabase.from('reference_projects').select(projectSelect).eq('slug', slug).eq('status', 'published').maybeSingle()
  if (error) throw new Error(`Kunde inte läsa referensen: ${error.message}`)
  return data ? mapProject(data as unknown as DbProject) : null
})

export async function getFeaturedReferences() {
  const supabase = await createSupabaseServerClient()
  if (!supabase) return seedReferences.filter((project) => project.featuredPosition).toSorted((a, b) => (a.featuredPosition ?? 4) - (b.featuredPosition ?? 4)).slice(0, 3)
  const { data, error } = await supabase
    .from('reference_projects')
    .select(projectSelect)
    .eq('status', 'published')
    .not('featured_position', 'is', null)
    .order('featured_position', { ascending: true })
    .limit(3)
  if (error) throw new Error(`Kunde inte läsa utvalda referenser: ${error.message}`)
  return ((data ?? []) as unknown as DbProject[]).map(mapProject)
}

export async function getAdjacentReferences(project: ReferenceProject) {
  const result = await getPublishedReferences({ limit: 24 })
  const index = result.projects.findIndex((item) => item.id === project.id)
  return {
    previous: index > 0 ? result.projects[index - 1] : null,
    next: index >= 0 && index < result.projects.length - 1 ? result.projects[index + 1] : null,
  }
}

export async function getAllPublishedSlugs() {
  const supabase = await createSupabaseServerClient()
  if (!supabase) return seedReferences.filter((project) => project.status === 'published').map(({ slug, updatedAt }) => ({ slug, updatedAt }))
  const { data, error } = await supabase.from('reference_projects').select('slug,updated_at').eq('status', 'published')
  if (error) throw new Error(`Kunde inte läsa sitemap-data: ${error.message}`)
  return (data ?? []).map((project) => ({ slug: project.slug, updatedAt: project.updated_at }))
}
