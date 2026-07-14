import { describe, expect, it } from 'vitest'
import { publishReferenceSchema, referenceDetailsSchema } from './reference-schema'

describe('referenceDetailsSchema', () => {
  it('requires title and location', () => {
    expect(referenceDetailsSchema.safeParse({ title: '', location: '', products: [] }).success).toBe(false)
  })

  it('accepts the supported products', () => {
    const result = referenceDetailsSchema.parse({ title: 'Salt & Brygga', location: 'Helsingborg', products: ['parasoller', 'varme'] })
    expect(result.products).toEqual(['parasoller', 'varme'])
  })
})

describe('publishReferenceSchema', () => {
  const image = { storagePath: '1/image.webp', publicUrl: 'https://example.com/image.webp', altText: '', sortOrder: 0, isCover: true }

  it('requires exactly one cover image', () => {
    expect(publishReferenceSchema.safeParse({ projectId: 1, images: [{ ...image, isCover: false }] }).success).toBe(false)
    expect(publishReferenceSchema.safeParse({ projectId: 1, images: [image, { ...image, storagePath: '1/2.webp', sortOrder: 1 }] }).success).toBe(false)
  })

  it('accepts 1–10 complete images', () => {
    expect(publishReferenceSchema.safeParse({ projectId: 1, images: [image] }).success).toBe(true)
    expect(publishReferenceSchema.safeParse({ projectId: 1, images: Array.from({ length: 11 }, (_, index) => ({ ...image, storagePath: `1/${index}.webp`, sortOrder: index, isCover: index === 0 })) }).success).toBe(false)
  })
})
