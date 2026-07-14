import type { MetadataRoute } from 'next'
export default function robots(): MetadataRoute.Robots { const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://brixx.se'; return { rules: { userAgent: '*', allow: '/', disallow: ['/team', '/auth/'] }, sitemap: `${baseUrl}/sitemap.xml` } }
