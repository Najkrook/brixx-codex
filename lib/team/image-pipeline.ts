'use client'

import imageCompression from 'browser-image-compression'

export const MAX_REFERENCE_IMAGES = 10
export const MAX_SOURCE_BYTES = 25 * 1024 * 1024
const acceptedExtensions = ['jpg', 'jpeg', 'png', 'webp', 'heic', 'heif']

export function isAcceptedImage(file: File) {
  const extension = file.name.split('.').pop()?.toLowerCase() ?? ''
  return file.type.startsWith('image/') && acceptedExtensions.includes(extension) || acceptedExtensions.includes(extension)
}

export function validateImages(files: File[]) {
  if (files.length < 1) return 'Välj minst en bild.'
  if (files.length > MAX_REFERENCE_IMAGES) return `Du kan publicera högst ${MAX_REFERENCE_IMAGES} bilder.`
  const invalid = files.find((file) => !isAcceptedImage(file))
  if (invalid) return `${invalid.name} har ett filformat som inte stöds.`
  const tooLarge = files.find((file) => file.size > MAX_SOURCE_BYTES)
  if (tooLarge) return `${tooLarge.name} är större än 25 MB.`
  return null
}

async function convertHeic(file: File) {
  if (!/\.(heic|heif)$/i.test(file.name) && !/hei[cf]/i.test(file.type)) return file
  const { default: heic2any } = await import('heic2any')
  const output = await heic2any({ blob: file, toType: 'image/jpeg', quality: 0.92 })
  const blob = Array.isArray(output) ? output[0] : output
  return new File([blob], file.name.replace(/\.(heic|heif)$/i, '.jpg'), { type: 'image/jpeg' })
}

export async function prepareImage(file: File) {
  const source = await convertHeic(file)
  const compressed = await imageCompression(source, {
    maxSizeMB: 2.2,
    maxWidthOrHeight: 2400,
    useWebWorker: true,
    fileType: 'image/webp',
    initialQuality: 0.86,
    preserveExif: false,
  })
  const stem = source.name.replace(/\.[^.]+$/, '').replace(/[^a-z0-9_-]+/gi, '-').toLowerCase()
  return new File([compressed], `${stem || 'referens'}.webp`, { type: 'image/webp', lastModified: Date.now() })
}
