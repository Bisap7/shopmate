'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Field, FormError, Input, Select, Textarea } from '@/components/ui/field'
import { Modal } from '@/components/ui/modal'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { ImagePicker } from '@/components/image-picker'
import { createClient } from '@/lib/supabase/client'
import { removeImage, uploadImage } from '@/lib/images'
import { errorMessage, formatPrice } from '@/lib/utils'
import type { CategoryOption, Product } from '@/lib/types'

export function ProductFormModal({
  categories,
  product,
  defaultCategoryId,
  onClose,
}: {
  categories: CategoryOption[]
  product?: Product
  defaultCategoryId?: string
  onClose: () => void
}) {
  const router = useRouter()
  const supabase = createClient()

  const [name, setName] = useState(product?.name ?? '')
  const [brand, setBrand] = useState(product?.brand ?? '')
  const [description, setDescription] = useState(product?.description ?? '')
  const [selling, setSelling] = useState(product ? String(product.selling_price) : '')
  const [purchase, setPurchase] = useState(product?.purchase_price != null ? String(product.purchase_price) : '')
  const [categoryId, setCategoryId] = useState(product?.category_id ?? defaultCategoryId ?? categories[0]?.id ?? '')
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(product?.image_url ?? null)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const sp = parseFloat(selling)
  const pp = parseFloat(purchase)
  const profit = purchase.trim() !== '' && !isNaN(sp) && !isNaN(pp) ? sp - pp : null

  function pick(f: File) {
    if (preview && file) URL.revokeObjectURL(preview)
    setFile(f)
    setPreview(URL.createObjectURL(f))
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    if (!name.trim()) return setError('Enter the product name.')
    if (!categoryId) return setError('Choose a category.')
    if (selling.trim() === '' || isNaN(sp) || sp < 0) return setError('Enter a valid selling price.')
    if (purchase.trim() !== '' && (isNaN(pp) || pp < 0)) return setError('Purchase price must be a valid number, or leave it empty.')
    if (!product && !file) return setError('Add a product photo.')

    setSaving(true)
    let uploaded: string | null = null
    try {
      let image_url = product?.image_url ?? ''
      if (file) {
        uploaded = await uploadImage(supabase, file, 'products')
        image_url = uploaded
      }
      const payload = {
        name: name.trim(),
        brand: brand.trim() || null,
        description: description.trim() || null,
        selling_price: sp,
        purchase_price: purchase.trim() === '' ? null : pp,
        category_id: categoryId,
        image_url,
      }
      const { error: dbError } = product
        ? await supabase.from('products').update(payload).eq('id', product.id)
        : await supabase.from('products').insert(payload)
      if (dbError) throw dbError
      if (product && uploaded) await removeImage(supabase, product.image_url)
      router.refresh()
      onClose()
    } catch (err) {
      if (uploaded) await removeImage(supabase, uploaded).catch(() => {})
      setError(errorMessage(err))
      setSaving(false)
    }
  }

  async function remove() {
    if (!product) return
    setDeleting(true)
    try {
      const { error: dbError } = await supabase.from('products').delete().eq('id', product.id)
      if (dbError) throw dbError
      await removeImage(supabase, product.image_url).catch(() => {})
      router.refresh()
      onClose()
    } catch (err) {
      setConfirmDelete(false)
      setError(errorMessage(err))
      setDeleting(false)
    }
  }

  return (
    <>
      <Modal open onOpenChange={(o) => !o && !saving && onClose()} title={product ? 'Edit product' : 'Add product'}>
        {categories.length === 0 ? (
          <div className="space-y-4 py-2">
            <p className="text-sm text-muted-foreground">Products live inside categories. Create a category first.</p>
            <Link
              href="/categories"
              onClick={onClose}
              className="inline-flex h-11 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground"
            >
              Go to categories
            </Link>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <ImagePicker preview={preview} onPick={pick} label="Add product photo" />
            <Field label="Product name">
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Himalaya Face Wash 100ml" />
            </Field>
            <Field label="Category">
              <Select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Selling price">
                <Input
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.01"
                  value={selling}
                  onChange={(e) => setSelling(e.target.value)}
                  placeholder="रु."
                />
              </Field>
              <Field label="Purchase price" hint="optional">
                <Input
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.01"
                  value={purchase}
                  onChange={(e) => setPurchase(e.target.value)}
                  placeholder="रु."
                />
              </Field>
            </div>
            {profit !== null && (
              <p className="rounded-xl bg-primary-soft px-3 py-2 text-sm font-semibold text-primary">
                Profit per item: {profit < 0 ? '−' : ''}
                {formatPrice(Math.abs(profit))}
              </p>
            )}
            <Field label="Brand" hint="optional">
              <Input value={brand} onChange={(e) => setBrand(e.target.value)} />
            </Field>
            <Field label="Description" hint="optional">
              <Textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} />
            </Field>
            <FormError message={error} />
            <div className="flex gap-3 pt-1">
              {product && (
                <Button
                  variant="outline"
                  size="lg"
                  className="text-destructive"
                  onClick={() => setConfirmDelete(true)}
                  disabled={saving}
                  aria-label="Delete product"
                >
                  <Trash2 className="h-5 w-5" />
                </Button>
              )}
              <Button type="submit" size="lg" className="flex-1" disabled={saving}>
                {saving ? 'Saving…' : product ? 'Save changes' : 'Add product'}
              </Button>
            </div>
          </form>
        )}
      </Modal>
      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title={`Delete “${product?.name ?? ''}”?`}
        description="The product and its photo will be removed for both users. This can’t be undone."
        loading={deleting}
        onConfirm={remove}
      />
    </>
  )
}
