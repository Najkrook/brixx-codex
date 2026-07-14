export const productSlugs = ['parasoller', 'vindskydd', 'varme'] as const

export type ProductSlug = (typeof productSlugs)[number]
export type ReferenceStatus = 'processing' | 'published' | 'archived'
export type TeamRole = 'admin' | 'editor'

export interface ReferenceImage {
  id: number
  projectId: number
  storagePath: string
  publicUrl: string
  altText: string | null
  sortOrder: number
  isCover: boolean
}

export interface ReferenceProject {
  id: number
  slug: string
  title: string
  location: string
  description: string | null
  status: ReferenceStatus
  featuredPosition: number | null
  publishedAt: string | null
  createdAt: string
  updatedAt: string
  createdBy: string | null
  updatedBy: string | null
  images: ReferenceImage[]
  products: ProductSlug[]
}

export interface TeamProfile {
  id: string
  email: string
  displayName: string
  role: TeamRole
  isActive: boolean
  createdAt: string
}

export interface ReferencePageResult {
  projects: ReferenceProject[]
  nextCursor: string | null
}

export interface ReferenceFilters {
  search?: string
  product?: ProductSlug | 'alla'
  cursor?: string
  limit?: number
}

export const productLabels: Record<ProductSlug, string> = {
  parasoller: 'Parasoller',
  vindskydd: 'Vindskydd',
  varme: 'Värme',
}
