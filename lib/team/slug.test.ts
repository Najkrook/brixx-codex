import { describe, expect, it } from 'vitest'
import { slugify } from './slug'

describe('slugify', () => {
  it('creates stable URL-safe Swedish slugs', () => {
    expect(slugify('Smygehus Havsbad · Värme')).toBe('smygehus-havsbad-varme')
  })

  it('falls back for titles without URL-safe characters', () => {
    expect(slugify('—')).toBe('referens')
  })
})
