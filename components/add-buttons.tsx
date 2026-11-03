'use client'

import { useState } from 'react'
import { Plus } from 'lucide-react'
import { Button, type ButtonProps } from '@/components/ui/button'
import { ProductFormModal } from '@/components/product-form'
import { CategoryFormModal } from '@/components/category-form'
import type { CategoryOption } from '@/lib/types'

export function AddProductButton({
  categories,
  defaultCategoryId,
  label = 'Add product',
  ...props
}: { categories: CategoryOption[]; defaultCategoryId?: string; label?: string } & ButtonProps) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button onClick={() => setOpen(true)} {...props}>
        <Plus className="h-5 w-5" />
        {label}
      </Button>
      {open && <ProductFormModal categories={categories} defaultCategoryId={defaultCategoryId} onClose={() => setOpen(false)} />}
    </>
  )
}

export function AddCategoryButton(props: ButtonProps) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button onClick={() => setOpen(true)} {...props}>
        <Plus className="h-5 w-5" />
        Add category
      </Button>
      {open && <CategoryFormModal onClose={() => setOpen(false)} />}
    </>
  )
}
