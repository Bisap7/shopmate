import type { SupabaseClient } from '@supabase/supabase-js'

export const BUCKET = 'shop-images'

/** Resize to max 1000px and re-encode (WebP, or JPEG where WebP encoding is unsupported). */
export async function compressImage(file: File, max = 1000, quality = 0.8): Promise<Blob> {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height))
  const w = Math.max(1, Math.round(bitmap.width * scale))
  const h = Math.max(1, Math.round(bitmap.height * scale))
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Could not process the image.')
  ctx.drawImage(bitmap, 0, 0, w, h)
  const toBlob = (type: string) => new Promise<Blob | null>((r) => canvas.toBlob(r, type, quality))
  let blob = await toBlob('image/webp')
  if (!blob || blob.type !== 'image/webp') blob = await toBlob('image/jpeg')
  if (!blob) throw new Error('Could not process the image.')
  return blob
}

export async function uploadImage(supabase: SupabaseClient, file: File, folder: 'products' | 'categories') {
  const blob = await compressImage(file)
  const ext = blob.type === 'image/webp' ? 'webp' : 'jpg'
  const uniqueId =
  typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`

const path = `${folder}/${uniqueId}.${ext}`
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, blob, { contentType: blob.type, cacheControl: '31536000' })
  if (error) throw error
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl
}

/** Best-effort delete of a previously uploaded image by its public URL. */
export async function removeImage(supabase: SupabaseClient, url?: string | null) {
  if (!url) return
  const marker = `/${BUCKET}/`
  const i = url.indexOf(marker)
  if (i < 0) return
  const path = decodeURIComponent(url.slice(i + marker.length).split('?')[0])
  await supabase.storage.from(BUCKET).remove([path])
}
