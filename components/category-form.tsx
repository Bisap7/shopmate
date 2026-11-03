'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Field, FormError, Input } from '@/components/ui/field'
import { Modal } from '@/components/ui/modal'
import { ImagePicker } from '@/components/image-picker'
import { createClient } from '@/lib/supabase/client'
import { removeImage, uploadImage } from '@/lib/images'
import { errorMessage, isUniqueViolation } from '@/lib/utils'
import type { Category } from '@/lib/types'

export function CategoryFormModal({ category, onClose }: { category?: Category; onClose: () => void }) {
  const router = useRouter()
  const supabase = createClient()
  const [name, setName] = useState(category?.name ?? '')
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(category?.image_url ?? null)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    if (!name.trim()) return setError('Enter a category name.')
    setSaving(true)
    let uploaded: string | null = null
    try {
      let image_url = category?.image_url ?? null
      if (file) {
        uploaded = await uploadImage(supabase, file, 'categories')
        image_url = uploaded
      }
      const payload = { name: name.trim(), image_url }
      const { error: dbError } = category
        ? await supabase.from('categories').update(payload).eq('id', category.id)
        : await supabase.from('categories').insert(payload)
      if (dbError) throw dbError
      if (category && uploaded) await removeImage(supabase, category.image_url)
      router.refresh()
      onClose()
    } catch (err) {
      if (uploaded) await removeImage(supabase, uploaded).catch(() => {})
      setError(isUniqueViolation(err) ? 'A category with this name already exists.' : errorMessage(err))
      setSaving(false)
    }
  }

  return (
    <Modal open onOpenChange={(o) => !o && !saving && onClose()} title={category ? 'Edit category' : 'Add category'}>
      <form onSubmit={submit} className="space-y-4">
        <ImagePicker
          preview={preview}
          onPick={(f) => {
            setFile(f)
            setPreview(URL.createObjectURL(f))
          }}
          label="Add category photo"
        />
        <Field label="Category name">
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Face Wash" />
        </Field>
        <FormError message={error} />
        <Button type="submit" size="lg" className="w-full" disabled={saving}>
          {saving ? 'Saving…' : category ? 'Save changes' : 'Add category'}
        </Button>
      </form>
    </Modal>
  )
}
