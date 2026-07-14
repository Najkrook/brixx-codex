'use client'

import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUp, Camera, Check, ImagePlus, LoaderCircle, Star, Trash2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { createProcessingReference, registerAndPublishReference, updateReference } from '@/app/actions/references'
import { createSupabaseBrowserClient } from '@/lib/supabase/client'
import { clearReferenceDraft, loadReferenceDraft, saveReferenceDraft } from '@/lib/team/draft-store'
import { MAX_REFERENCE_IMAGES, prepareImage, validateImages } from '@/lib/team/image-pipeline'
import { productLabels, productSlugs, type ProductSlug } from '@/lib/types'

type SelectedImage = {
  id: string
  file: File
  preview: string
  storagePath?: string
  publicUrl?: string
}

function newImage(file: File): SelectedImage {
  return { id: crypto.randomUUID(), file, preview: URL.createObjectURL(file) }
}

function storedImage(image: SelectedImage) {
  return { id: image.id, file: image.file, storagePath: image.storagePath, publicUrl: image.publicUrl }
}

export function ReferenceUploadForm() {
  const router = useRouter()
  const [title, setTitle] = useState('')
  const [location, setLocation] = useState('')
  const [description, setDescription] = useState('')
  const [products, setProducts] = useState<ProductSlug[]>([])
  const [images, setImages] = useState<SelectedImage[]>([])
  const [coverId, setCoverId] = useState<string | null>(null)
  const [projectId, setProjectId] = useState<number | null>(null)
  const [hydrated, setHydrated] = useState(false)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')
  const [progress, setProgress] = useState(0)
  const [publishing, setPublishing] = useState(false)
  const imageRef = useRef<SelectedImage[]>([])

  useEffect(() => {
    loadReferenceDraft().then((draft) => {
      if (draft) {
        setTitle(draft.title)
        setLocation(draft.location)
        setDescription(draft.description)
        setProducts(draft.products)
        const restored = draft.images.map((image) => ({ ...image, preview: URL.createObjectURL(image.file) }))
        setImages(restored)
        setCoverId(draft.coverId)
        setProjectId(draft.projectId)
      }
    }).catch(() => undefined).finally(() => setHydrated(true))
  }, [])

  useEffect(() => { imageRef.current = images }, [images])
  useEffect(() => () => imageRef.current.forEach((image) => URL.revokeObjectURL(image.preview)), [])

  useEffect(() => {
    if (!hydrated || publishing) return
    const timer = window.setTimeout(() => {
      saveReferenceDraft({
        title, location, description, products, coverId, projectId, updatedAt: new Date().toISOString(),
        images: images.map(storedImage),
      }).catch(() => undefined)
    }, 450)
    return () => window.clearTimeout(timer)
  }, [coverId, description, hydrated, images, location, products, projectId, publishing, title])

  function addFiles(fileList: FileList | null) {
    if (!fileList) return
    setError('')
    const files = Array.from(fileList)
    const combined = [...images.map((image) => image.file), ...files]
    const validation = validateImages(combined)
    if (validation) return setError(validation)
    const additions = files.map(newImage)
    setImages((current) => [...current, ...additions])
    setCoverId((current) => current ?? additions[0]?.id ?? null)
  }

  function removeImage(id: string) {
    setImages((current) => {
      const removed = current.find((image) => image.id === id)
      if (removed) URL.revokeObjectURL(removed.preview)
      const next = current.filter((image) => image.id !== id)
      if (coverId === id) setCoverId(next[0]?.id ?? null)
      return next
    })
  }

  function moveImage(index: number, direction: -1 | 1) {
    setImages((current) => {
      const target = index + direction
      if (target < 0 || target >= current.length) return current
      const next = [...current]
      ;[next[index], next[target]] = [next[target], next[index]]
      return next
    })
  }

  function toggleProduct(product: ProductSlug) {
    setProducts((current) => current.includes(product) ? current.filter((item) => item !== product) : [...current, product])
  }

  async function publish(event: React.FormEvent) {
    event.preventDefault()
    setError('')
    if (!title.trim() || !location.trim()) return setError('Titel och ort måste fyllas i.')
    const validation = validateImages(images.map((image) => image.file))
    if (validation) return setError(validation)
    if (!coverId) return setError('Välj en omslagsbild.')
    setPublishing(true)
    try {
      let currentProjectId = projectId
      if (!currentProjectId) {
        setStatus('Skapar projekt…')
        const created = await createProcessingReference({ title, location, description, products })
        if (!created.ok) throw new Error(created.error)
        currentProjectId = created.data.id
        setProjectId(currentProjectId)
      } else {
        const updated = await updateReference(currentProjectId, { title, location, description, products })
        if (!updated.ok) throw new Error(updated.error)
      }
      const supabase = createSupabaseBrowserClient()
      if (!supabase) throw new Error('Anslut Supabase för att publicera.')
      const uploaded = [...images]
      for (let index = 0; index < uploaded.length; index += 1) {
        if (!uploaded[index].storagePath || !uploaded[index].publicUrl) {
          setStatus(`Optimerar och laddar upp bild ${index + 1} av ${uploaded.length}…`)
          const prepared = await prepareImage(uploaded[index].file)
          const storagePath = `${currentProjectId}/${crypto.randomUUID()}.webp`
          const { error: uploadError } = await supabase.storage.from('reference-images').upload(storagePath, prepared, { contentType: 'image/webp', upsert: false })
          if (uploadError) throw uploadError
          const { data } = supabase.storage.from('reference-images').getPublicUrl(storagePath)
          uploaded[index] = { ...uploaded[index], storagePath, publicUrl: data.publicUrl }
          setImages([...uploaded])
          await saveReferenceDraft({
            title, location, description, products, coverId, projectId: currentProjectId, updatedAt: new Date().toISOString(),
            images: uploaded.map(storedImage),
          })
        }
        setProgress(Math.round(((index + 1) / uploaded.length) * 90))
      }
      setStatus('Publicerar projektet…')
      const result = await registerAndPublishReference(currentProjectId, uploaded.map((image, index) => ({
        storagePath: image.storagePath as string,
        publicUrl: image.publicUrl as string,
        altText: '',
        sortOrder: index,
        isCover: image.id === coverId,
      })))
      if (!result.ok) throw new Error(result.error)
      setProgress(100)
      await clearReferenceDraft()
      router.push(`/referenser/${result.data.slug}`)
      router.refresh()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Publiceringen avbröts. Ditt utkast är sparat.')
      setStatus('Utkastet är sparat och kan återupptas.')
      setPublishing(false)
    }
  }

  return (
    <form className="team-upload-form" onSubmit={publish}>
      <section className="team-upload-card team-upload-card--images">
        <div className="team-section-heading"><div><span>01</span><h2>Bilder</h2></div><small>{images.length}/{MAX_REFERENCE_IMAGES}</small></div>
        <div className="team-image-actions">
          <label><Camera size={22} />Ta bild<input hidden type="file" accept="image/*,.heic,.heif" capture="environment" onChange={(event) => { addFiles(event.target.files); event.target.value = '' }} /></label>
          <label><ImagePlus size={22} />Välj bilder<input hidden type="file" accept="image/jpeg,image/png,image/webp,.heic,.heif" multiple onChange={(event) => { addFiles(event.target.files); event.target.value = '' }} /></label>
        </div>
        {images.length ? <div className="team-image-grid">{images.map((image, index) => <article className={image.id === coverId ? 'is-cover' : ''} key={image.id}><img src={image.preview} alt="" /><button className="team-cover-button" type="button" onClick={() => setCoverId(image.id)}><Star size={14} fill={image.id === coverId ? 'currentColor' : 'none'} />{image.id === coverId ? 'Omslag' : 'Välj omslag'}</button><div className="team-image-order"><button type="button" disabled={index === 0} onClick={() => moveImage(index, -1)} aria-label="Flytta bilden bakåt"><ArrowUp size={16} /></button><button type="button" disabled={index === images.length - 1} onClick={() => moveImage(index, 1)} aria-label="Flytta bilden framåt"><ArrowDown size={16} /></button><button type="button" onClick={() => removeImage(image.id)} aria-label="Ta bort bilden"><Trash2 size={16} /></button></div></article>)}</div> : <p className="team-image-hint">JPEG, PNG, WebP eller HEIC. Bilderna optimeras och platsdata tas bort före uppladdning.</p>}
      </section>

      <section className="team-upload-card">
        <div className="team-section-heading"><div><span>02</span><h2>Projektuppgifter</h2></div><small>Obligatoriskt</small></div>
        <div className="team-fields"><label>Projekttitel<input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={140} required placeholder="Till exempel Hotel Flora" /></label><label>Ort<input value={location} onChange={(event) => setLocation(event.target.value)} maxLength={100} required placeholder="Göteborg" /></label><label className="team-field-wide">Kort beskrivning <small>Valfritt</small><textarea value={description} onChange={(event) => setDescription(event.target.value)} maxLength={2000} rows={4} placeholder="Berätta kort om utemiljön…" /></label></div>
      </section>

      <section className="team-upload-card">
        <div className="team-section-heading"><div><span>03</span><h2>Produkter</h2></div><small>Valfritt</small></div>
        <div className="team-product-options">{productSlugs.map((product) => <label className={products.includes(product) ? 'is-selected' : ''} key={product}><input type="checkbox" checked={products.includes(product)} onChange={() => toggleProduct(product)} /><span>{products.includes(product) ? <Check size={17} /> : null}</span>{productLabels[product]}</label>)}</div>
      </section>

      {error ? <p className="form-message form-message--error team-upload-message" role="alert">{error}</p> : null}
      {status ? <p className="team-upload-status" role="status">{status}</p> : null}
      <div className="team-publish-bar"><div>{publishing ? <><div className="team-progress"><span style={{ width: `${progress}%` }} /></div><small>{progress}% klart</small></> : <small>Utkastet sparas automatiskt på den här enheten.</small>}</div><button className="team-primary-button" type="submit" disabled={publishing}>{publishing ? <><LoaderCircle className="spin" size={18} />Publicerar…</> : 'Publicera referens'}</button></div>
    </form>
  )
}
