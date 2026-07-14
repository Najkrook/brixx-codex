'use client'

import type { ProductSlug } from '@/lib/types'

export interface StoredDraftImage {
  id: string
  file: File
  storagePath?: string
  publicUrl?: string
}

export interface ReferenceDraft {
  title: string
  location: string
  description: string
  products: ProductSlug[]
  images: StoredDraftImage[]
  coverId: string | null
  projectId: number | null
  updatedAt: string
}

const databaseName = 'brixx-team'
const storeName = 'reference-drafts'
const draftKey = 'new-reference'

function openDatabase() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(databaseName, 1)
    request.onupgradeneeded = () => request.result.createObjectStore(storeName)
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

export async function saveReferenceDraft(draft: ReferenceDraft) {
  const database = await openDatabase()
  await new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(storeName, 'readwrite')
    transaction.objectStore(storeName).put(draft, draftKey)
    transaction.oncomplete = () => resolve()
    transaction.onerror = () => reject(transaction.error)
  })
  database.close()
}

export async function loadReferenceDraft() {
  const database = await openDatabase()
  const draft = await new Promise<ReferenceDraft | null>((resolve, reject) => {
    const request = database.transaction(storeName).objectStore(storeName).get(draftKey)
    request.onsuccess = () => resolve((request.result as ReferenceDraft | undefined) ?? null)
    request.onerror = () => reject(request.error)
  })
  database.close()
  return draft
}

export async function clearReferenceDraft() {
  const database = await openDatabase()
  await new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(storeName, 'readwrite')
    transaction.objectStore(storeName).delete(draftKey)
    transaction.oncomplete = () => resolve()
    transaction.onerror = () => reject(transaction.error)
  })
  database.close()
}
