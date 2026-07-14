import { z } from 'zod'
import { productSlugs } from '@/lib/types'

export const referenceDetailsSchema = z.object({
  title: z.string().trim().min(1, 'Ange en projekttitel.').max(140),
  location: z.string().trim().min(1, 'Ange en ort.').max(100),
  description: z.string().trim().max(2000).optional().default(''),
  products: z.array(z.enum(productSlugs)).max(productSlugs.length).default([]),
})

export const uploadedImageSchema = z.object({
  storagePath: z.string().min(1).max(500),
  publicUrl: z.url(),
  altText: z.string().trim().max(240).optional().default(''),
  sortOrder: z.number().int().min(0).max(9),
  isCover: z.boolean(),
})

export const publishReferenceSchema = z.object({
  projectId: z.number().int().positive(),
  images: z.array(uploadedImageSchema).min(1).max(10).refine(
    (images) => images.filter((image) => image.isCover).length === 1,
    'Välj exakt en omslagsbild.',
  ),
})

export type ReferenceDetailsInput = z.infer<typeof referenceDetailsSchema>
export type UploadedImageInput = z.infer<typeof uploadedImageSchema>
