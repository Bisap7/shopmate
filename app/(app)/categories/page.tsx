import { Layers } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { AddCategoryButton } from '@/components/add-buttons'
import { CategoryCard } from '@/components/category-card'
import { Empty } from '@/components/products-browser'
import type { CategoryWithCount } from '@/lib/types'

export const metadata = { title: 'Categories' }

export default async function CategoriesPage() {
  const supabase = await createClient()
  const { data } = await supabase.from('categories').select('*, products(count)').order('name')
  const categories = (data ?? []) as CategoryWithCount[]

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-extrabold">Categories</h1>
        <AddCategoryButton />
      </header>
      {categories.length === 0 ? (
        <Empty icon={<Layers className="h-8 w-8" />} title="No categories yet" text="Create your first category, like Shampoo or Soaps.">
          <AddCategoryButton size="lg" />
        </Empty>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
          {categories.map((c) => (
            <CategoryCard key={c.id} category={c} />
          ))}
        </div>
      )}
    </div>
  )
}
