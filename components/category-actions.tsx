'use client'

import { useState } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { AddProductButton } from '@/components/add-buttons'
import { CategoryFormModal } from '@/components/category-form'
import { DeleteCategoryModal } from '@/components/delete-category'
import type { Category, CategoryOption } from '@/lib/types'

export function CategoryActions({
  category,
  productCount,
  allCategories,
}: {
  category: Category
  productCount: number
  allCategories: CategoryOption[]
}) {
  const [edit, setEdit] = useState(false)
  const [del, setDel] = useState(false)
  return (
    <div className="flex flex-wrap gap-2">
      <AddProductButton categories={allCategories} defaultCategoryId={category.id} />
      <Button variant="outline" onClick={() => setEdit(true)}>
        <Pencil className="h-4 w-4" />
        Edit
      </Button>
      <Button variant="outline" className="text-destructive" onClick={() => setDel(true)}>
        <Trash2 className="h-4 w-4" />
        Delete
      </Button>
      {edit && <CategoryFormModal category={category} onClose={() => setEdit(false)} />}
      {del && (
        <DeleteCategoryModal
          category={category}
          productCount={productCount}
          others={allCategories.filter((c) => c.id !== category.id)}
          onClose={() => setDel(false)}
        />
      )}
    </div>
  )
}
