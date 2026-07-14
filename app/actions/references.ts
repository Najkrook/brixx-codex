'use server'

import { revalidatePath } from 'next/cache'
import { verifyTeamMember } from '@/lib/auth'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { publishReferenceSchema, referenceDetailsSchema, type ReferenceDetailsInput, type UploadedImageInput } from '@/lib/team/reference-schema'
import { slugify } from '@/lib/team/slug'

export type MutationResult<T = undefined> = { ok: true; data: T } | { ok: false; error: string }

function message(error: unknown) {
  return error instanceof Error ? error.message : 'Något gick fel. Försök igen.'
}

function revalidateReferencePages(slug?: string) {
  revalidatePath('/')
  revalidatePath('/referenser')
  if (slug) revalidatePath(`/referenser/${slug}`)
  revalidatePath('/sitemap.xml')
  revalidatePath('/team')
}

export async function createProcessingReference(input: ReferenceDetailsInput): Promise<MutationResult<{ id: number; slug: string }>> {
  try {
    const member = await verifyTeamMember()
    const values = referenceDetailsSchema.parse(input)
    const supabase = await createSupabaseServerClient()
    if (!supabase) throw new Error('Anslut Supabase för att publicera.')
    const baseSlug = slugify(values.title)
    const { data: existing } = await supabase.from('reference_projects').select('slug').like('slug', `${baseSlug}%`)
    const used = new Set((existing ?? []).map((row) => row.slug))
    let slug = baseSlug
    let suffix = 2
    while (used.has(slug)) slug = `${baseSlug}-${suffix++}`

    const { data, error } = await supabase
      .from('reference_projects')
      .insert({
        slug,
        title: values.title,
        location: values.location,
        description: values.description || null,
        status: 'processing',
        created_by: member.id,
        updated_by: member.id,
      })
      .select('id,slug')
      .single()
    if (error) throw error
    if (values.products.length) {
      const { error: productError } = await supabase.from('reference_project_products').insert(
        values.products.map((product) => ({ project_id: data.id, product_slug: product })),
      )
      if (productError) throw productError
    }
    await supabase.from('reference_activity').insert({ project_id: data.id, actor_id: member.id, action: 'created' })
    return { ok: true, data: { id: data.id, slug: data.slug } }
  } catch (error) {
    return { ok: false, error: message(error) }
  }
}

export async function registerAndPublishReference(projectId: number, images: UploadedImageInput[]): Promise<MutationResult<{ slug: string }>> {
  try {
    await verifyTeamMember()
    const values = publishReferenceSchema.parse({ projectId, images })
    const supabase = await createSupabaseServerClient()
    if (!supabase) throw new Error('Anslut Supabase för att publicera.')
    const { data: project, error: projectError } = await supabase
      .from('reference_projects')
      .select('id,slug,status')
      .eq('id', values.projectId)
      .eq('status', 'processing')
      .single()
    if (projectError || !project) throw new Error('Projektutkastet kunde inte hittas.')
    const { data: slug, error: publishError } = await supabase.rpc('finalize_reference', {
      p_project_id: project.id,
      p_images: values.images,
    })
    if (publishError) throw publishError
    revalidateReferencePages(String(slug || project.slug))
    return { ok: true, data: { slug: String(slug || project.slug) } }
  } catch (error) {
    return { ok: false, error: message(error) }
  }
}

export async function updateReference(projectId: number, input: ReferenceDetailsInput): Promise<MutationResult> {
  try {
    const member = await verifyTeamMember()
    const values = referenceDetailsSchema.parse(input)
    const supabase = await createSupabaseServerClient()
    if (!supabase) throw new Error('Anslut Supabase för att spara.')
    const { data: project, error } = await supabase
      .from('reference_projects')
      .update({ title: values.title, location: values.location, description: values.description || null, updated_by: member.id })
      .eq('id', projectId)
      .select('slug')
      .single()
    if (error) throw error
    const { error: removeError } = await supabase.from('reference_project_products').delete().eq('project_id', projectId)
    if (removeError) throw removeError
    if (values.products.length) {
      const { error: insertError } = await supabase.from('reference_project_products').insert(
        values.products.map((product) => ({ project_id: projectId, product_slug: product })),
      )
      if (insertError) throw insertError
    }
    await supabase.from('reference_activity').insert({ project_id: projectId, actor_id: member.id, action: 'updated' })
    revalidateReferencePages(project.slug)
    return { ok: true, data: undefined }
  } catch (error) {
    return { ok: false, error: message(error) }
  }
}

export async function updateReferenceImages(
  projectId: number,
  images: Array<{ id: number; altText: string; sortOrder: number; isCover: boolean }>,
): Promise<MutationResult> {
  try {
    const member = await verifyTeamMember()
    if (images.length < 1 || images.length > 10 || images.filter((image) => image.isCover).length !== 1) {
      throw new Error('Projektet måste ha 1–10 bilder och exakt en omslagsbild.')
    }
    if (new Set(images.map((image) => image.id)).size !== images.length) throw new Error('Bildlistan innehåller dubbletter.')
    const supabase = await createSupabaseServerClient()
    if (!supabase) throw new Error('Anslut Supabase för att spara bilder.')
    const { data: project, error: projectError } = await supabase.from('reference_projects').select('slug,title,location').eq('id', projectId).single()
    if (projectError) throw projectError
    const { data: owned, error: ownedError } = await supabase.from('reference_images').select('id').eq('project_id', projectId)
    if (ownedError) throw ownedError
    const ownedIds = new Set((owned ?? []).map((image) => image.id))
    if (images.some((image) => !ownedIds.has(image.id))) throw new Error('En eller flera bilder tillhör inte projektet.')

    const { error: coverError } = await supabase.from('reference_images').update({ is_cover: false }).eq('project_id', projectId)
    if (coverError) throw coverError
    for (const [index, image] of images.entries()) {
      const { error } = await supabase.from('reference_images').update({ sort_order: 50 + index }).eq('id', image.id).eq('project_id', projectId)
      if (error) throw error
    }
    for (const [index, image] of images.entries()) {
      const altText = image.altText.trim() || `${project.title}, ${project.location}`
      const { error } = await supabase.from('reference_images').update({ alt_text: altText, sort_order: index, is_cover: image.isCover }).eq('id', image.id).eq('project_id', projectId)
      if (error) throw error
    }
    await supabase.from('reference_projects').update({ updated_by: member.id }).eq('id', projectId)
    await supabase.from('reference_activity').insert({ project_id: projectId, actor_id: member.id, action: 'updated', details: { images: true } })
    revalidateReferencePages(project.slug)
    return { ok: true, data: undefined }
  } catch (error) {
    return { ok: false, error: message(error) }
  }
}

export async function archiveReference(projectId: number): Promise<MutationResult> {
  try {
    const member = await verifyTeamMember()
    const supabase = await createSupabaseServerClient()
    if (!supabase) throw new Error('Anslut Supabase för att arkivera.')
    const { data, error } = await supabase
      .from('reference_projects')
      .update({ status: 'archived', featured_position: null, updated_by: member.id })
      .eq('id', projectId)
      .neq('status', 'archived')
      .select('slug')
      .single()
    if (error) throw error
    await supabase.from('reference_activity').insert({ project_id: projectId, actor_id: member.id, action: 'archived' })
    revalidateReferencePages(data.slug)
    return { ok: true, data: undefined }
  } catch (error) {
    return { ok: false, error: message(error) }
  }
}

export async function setFeaturedReferences(projectIds: number[]): Promise<MutationResult> {
  try {
    await verifyTeamMember()
    if (projectIds.length > 3 || new Set(projectIds).size !== projectIds.length) throw new Error('Välj högst tre unika projekt.')
    const supabase = await createSupabaseServerClient()
    if (!supabase) throw new Error('Anslut Supabase för att spara urvalet.')
    const { error } = await supabase.rpc('set_featured_references', { p_project_ids: projectIds })
    if (error) throw error
    revalidateReferencePages()
    return { ok: true, data: undefined }
  } catch (error) {
    return { ok: false, error: message(error) }
  }
}
