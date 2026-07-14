'use client'

import { useState } from 'react'
import { ArrowDown, ArrowUp, Check, LoaderCircle, Star } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { updateReference, updateReferenceImages } from '@/app/actions/references'
import { productLabels, productSlugs, type ProductSlug, type ReferenceProject } from '@/lib/types'

type EditableImage = ReferenceProject['images'][number]

export function EditReferenceForm({ project }: { project: ReferenceProject }) {
  const router = useRouter()
  const [title, setTitle] = useState(project.title)
  const [location, setLocation] = useState(project.location)
  const [description, setDescription] = useState(project.description ?? '')
  const [products, setProducts] = useState<ProductSlug[]>(project.products)
  const [images, setImages] = useState<EditableImage[]>(project.images)
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState('')

  function move(index: number, direction: -1 | 1) {
    setImages((current) => {
      const target = index + direction
      if (target < 0 || target >= current.length) return current
      const next = [...current]
      ;[next[index], next[target]] = [next[target], next[index]]
      return next
    })
  }

  async function save(event: React.FormEvent) {
    event.preventDefault()
    setPending(true)
    setMessage('')
    const details = await updateReference(project.id, { title, location, description, products })
    if (!details.ok) { setMessage(details.error); setPending(false); return }
    const imageResult = await updateReferenceImages(project.id, images.map((image, index) => ({ id: image.id, altText: image.altText ?? '', sortOrder: index, isCover: image.isCover })))
    setMessage(imageResult.ok ? 'Ändringarna är publicerade.' : imageResult.error)
    setPending(false)
    router.refresh()
  }

  return <form className="team-edit-form" onSubmit={save}><section className="team-upload-card"><div className="team-section-heading"><div><span>01</span><h2>Projektuppgifter</h2></div></div><div className="team-fields"><label>Projekttitel<input value={title} onChange={(event) => setTitle(event.target.value)} required maxLength={140} /></label><label>Ort<input value={location} onChange={(event) => setLocation(event.target.value)} required maxLength={100} /></label><label className="team-field-wide">Kort beskrivning<textarea value={description} onChange={(event) => setDescription(event.target.value)} maxLength={2000} rows={4} /></label></div><div className="team-product-options">{productSlugs.map((product) => <label className={products.includes(product) ? 'is-selected' : ''} key={product}><input type="checkbox" checked={products.includes(product)} onChange={() => setProducts((current) => current.includes(product) ? current.filter((item) => item !== product) : [...current, product])} /><span>{products.includes(product) ? <Check size={17} /> : null}</span>{productLabels[product]}</label>)}</div></section><section className="team-upload-card"><div className="team-section-heading"><div><span>02</span><h2>Bilder och bildtexter</h2></div><small>Omslag + ordning</small></div><div className="team-edit-images">{images.map((image, index) => <article key={image.id}><img src={image.publicUrl} alt="" /><div><label>Alternativtext<input value={image.altText ?? ''} onChange={(event) => setImages((current) => current.map((item) => item.id === image.id ? { ...item, altText: event.target.value } : item))} maxLength={240} placeholder={`${title}, ${location}`} /></label><button className={image.isCover ? 'is-selected' : ''} type="button" onClick={() => setImages((current) => current.map((item) => ({ ...item, isCover: item.id === image.id })))}><Star size={16} fill={image.isCover ? 'currentColor' : 'none'} />{image.isCover ? 'Omslagsbild' : 'Gör till omslag'}</button><div><button type="button" disabled={index === 0} onClick={() => move(index, -1)}><ArrowUp size={16} />Tidigare</button><button type="button" disabled={index === images.length - 1} onClick={() => move(index, 1)}><ArrowDown size={16} />Senare</button></div></div></article>)}</div></section>{message ? <p className={`form-message ${message.includes('publicerade') ? 'form-message--success' : 'form-message--error'}`} role="status">{message}</p> : null}<button className="team-primary-button team-save-button" type="submit" disabled={pending}>{pending ? <LoaderCircle className="spin" size={18} /> : <Check size={18} />}Spara ändringar</button></form>
}
