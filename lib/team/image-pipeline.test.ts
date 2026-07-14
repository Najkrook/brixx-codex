import { describe, expect, it } from 'vitest'
import { isAcceptedImage, validateImages } from './image-pipeline'

function file(name: string, type: string, size = 10) {
  return new File([new Uint8Array(size)], name, { type })
}

describe('reference image validation', () => {
  it('supports JPEG, PNG, WebP, HEIC and HEIF', () => {
    expect(['field.jpg', 'field.png', 'field.webp', 'field.heic', 'field.heif'].every((name) => isAcceptedImage(file(name, 'image/jpeg')))).toBe(true)
  })

  it('rejects unsupported files, empty selections and more than ten images', () => {
    expect(validateImages([])).toContain('minst en')
    expect(validateImages([file('notes.pdf', 'application/pdf')])).toContain('inte stöds')
    expect(validateImages(Array.from({ length: 11 }, (_, index) => file(`${index}.jpg`, 'image/jpeg')))).toContain('högst 10')
  })

  it('rejects source images larger than 25 MB', () => {
    expect(validateImages([file('huge.jpg', 'image/jpeg', 25 * 1024 * 1024 + 1)])).toContain('25 MB')
  })
})
