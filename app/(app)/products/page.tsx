import { createClient } from '@/lib/supabase/server'
import { ProductsBrowser } from '@/components/products-browser'
import type { CategoryOption, Product } from '@/lib/types'

export const metadata = { title: 'All Products' }

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>
}) {
  const { q, category } = await searchParams
  const supabase = await createClient()
  const [{ data: prods }, { data: cats }] = await Promise.all([
    supabase.from('products').select('*, categories(name)').order('name'),
    supabase.from('categories').select('id,name').order('name'),
  ])

  return (
    <div className="space-y-2">
      <h1 className="mb-3 text-3xl font-extrabold">All Products</h1>
      <ProductsBrowser
        products={(prods ?? []) as unknown as Product[]}
        categories={(cats ?? []) as CategoryOption[]}
        initialQuery={q ?? ''}
        initialCategory={category ?? 'all'}
      />
    </div>
  )
}
