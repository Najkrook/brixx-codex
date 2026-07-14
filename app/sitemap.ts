import type { MetadataRoute } from 'next'
import { getAllPublishedSlugs } from '@/lib/references'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://brixx.se'
  const routes = ['', '/losningar', '/produkter', '/parasoller', '/vindskydd', '/varmare', '/referenser', '/om-brixx', '/kontakt', '/integritet']
  const projects = await getAllPublishedSlugs()
  return [
    ...routes.map((route) => ({ url: `${baseUrl}${route}`, lastModified: new Date(), changeFrequency: route === '/referenser' ? 'weekly' as const : 'monthly' as const, priority: route === '' ? 1 : 0.7 })),
    ...projects.map((project) => ({ url: `${baseUrl}/referenser/${project.slug}`, lastModified: new Date(project.updatedAt), changeFrequency: 'monthly' as const, priority: 0.6 })),
  ]
}
