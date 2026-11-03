'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { FormError, Select } from '@/components/ui/field'
import { Modal } from '@/components/ui/modal'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { createClient } from '@/lib/supabase/client'
import { removeImage } from '@/lib/images'
import { cn, errorMessage } from '@/lib/utils'
import type { Category, CategoryOption } from '@/lib/types'

export function DeleteCategoryModal({
  category,
  productCount,
  others,
  onClose,
}: {
  category: Category
  productCount: number
  others: CategoryOption[]
  onClose: () => void
}) {
  const router = useRouter()
  const supabase = createClient()
  const [mode, setMode] = useState<'move' | 'delete'>(others.length > 0 ? 'move' : 'delete')
  const [target, setTarget] = useState(others[0]?.id ?? '')
  const [sure, setSure] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function run() {
    setBusy(true)
    setError(null)
    try {
      if (productCount > 0) {
        if (mode === 'move') {
          const { error: e } = await supabase.from('products').update({ category_id: target }).eq('category_id', category.id)
          if (e) throw e
        } else {
          const { data: items, error: e1 } = await supabase.from('products').select('image_url').eq('category_id', category.id)
          if (e1) throw e1
          const { error: e2 } = await supabase.from('products').delete().eq('category_id', category.id)
          if (e2) throw e2
          await Promise.all((items ?? []).map((p) => removeImage(supabase, p.image_url).catch(() => {})))
        }
      }
      const { error: e3 } = await supabase.from('categories').delete().eq('id', category.id)
      if (e3) throw e3
      await removeImage(supabase, category.image_url).catch(() => {})
      router.replace('/categories')
      router.refresh()
    } catch (err) {
      setError(errorMessage(err))
      setBusy(false)
    }
  }

  if (productCount === 0) {
    return (
      <ConfirmDialog
        open
        onOpenChange={(o) => !o && !busy && onClose()}
        title={`Delete “${category.name}”?`}
        description="This category is empty. It will be removed for both users."
        loading={busy}
        onConfirm={run}
      />
    )
  }

  const plural = productCount === 1 ? 'product' : 'products'
  const option = (active: boolean) =>
    cn('block cursor-pointer rounded-xl border p-3 transition', active ? 'border-primary bg-primary-soft' : 'border-border')

  return (
    <Modal
      open
      onOpenChange={(o) => !o && !busy && onClose()}
      title={`Delete “${category.name}”?`}
      description={`It still has ${productCount} ${plural}. Choose what happens to them.`}
    >
      <div className="space-y-3">
        <label className={option(mode === 'move')}>
          <div className="flex items-center gap-2 font-semibold">
            <input type="radio" name="mode" checked={mode === 'move'} disabled={others.length === 0} onChange={() => setMode('move')} />
            Move {productCount} {plural} to another category
          </div>
          {mode === 'move' && (
            <Select className="mt-3" value={target} onChange={(e) => setTarget(e.target.value)}>
              {others.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          )}
        </label>
        <label className={option(mode === 'delete')}>
          <div className="flex items-center gap-2 font-semibold text-destructive">
            <input type="radio" name="mode" checked={mode === 'delete'} onChange={() => setMode('delete')} />
            Delete the category and its {productCount} {plural}
          </div>
          {mode === 'delete' && (
            <label className="mt-3 flex items-start gap-2 text-sm">
              <input type="checkbox" className="mt-0.5" checked={sure} onChange={(e) => setSure(e.target.checked)} />
              <span>I understand these products and their photos will be permanently deleted.</span>
            </label>
          )}
        </label>
        <FormError message={error} />
        <div className="flex gap-3 pt-1">
          <Button variant="outline" size="lg" className="flex-1" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button
            variant="danger"
            size="lg"
            className="flex-1"
            onClick={run}
            disabled={busy || (mode === 'delete' && !sure) || (mode === 'move' && !target)}
          >
            {busy ? 'Working…' : mode === 'move' ? 'Move & delete' : 'Delete all'}
          </Button>
        </div>
      </div>
    </Modal>
  )
}
