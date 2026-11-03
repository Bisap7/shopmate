import Link from 'next/link'
import { Layers, Package } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { SearchBox } from '@/components/search-box'
import { AddCategoryButton, AddProductButton } from '@/components/add-buttons'
import { CategoryCard } from '@/components/category-card'
import { ProductCard, ProductGrid } from '@/components/product-card'
import { Empty } from '@/components/products-browser'
import type { CategoryOption, CategoryWithCount, Product } from '@/lib/types'

export const metadata = { title: 'Dashboard' }

export default async function DashboardPage() {
  const supabase = await createClient()
  const [{ count }, { data: cats }, { data: recent }] = await Promise.all([
    supabase.from('products').select('*', { count: 'exact', head: true }),
    supabase.from('categories').select('*, products(count)').order('name'),
    supabase.from('products').select('*, categories(name)').order('updated_at', { ascending: false }).limit(8),
  ])
  const categories = (cats ?? []) as CategoryWithCount[]
  const options: CategoryOption[] = categories.map((c) => ({ id: c.id, name: c.name }))
  const products = (recent ?? []) as unknown as Product[]

  return (
    <div className="space-y-8">
      <header className="space-y-1">
        <h1 className="text-3xl font-extrabold">Welcome back</h1>
        <p className="text-muted-foreground">Search any product to see its price.</p>
      </header>

      <SearchBox />

      <section className="grid grid-cols-2 gap-3 sm:gap-4">
        <Stat icon={<Package className="h-5 w-5" />} value={count ?? 0} label="Products" />
        <Stat icon={<Layers className="h-5 w-5" />} value={categories.length} label="Categories" />
      </section>

      <div className="flex flex-wrap gap-3">
        <AddProductButton categories={options} size="lg" />
        <AddCategoryButton variant="outline" size="lg" />
      </div>

      <section className="space-y-3">
        <div className="flex items-end justify-between">
          <h2 className="text-xl font-bold">Categories</h2>
          {categories.length > 0 && (
            <Link href="/categories" className="text-sm font-semibold text-primary">
              See all
            </Link>
          )}
        </div>
        {categories.length === 0 ? (
          <Empty icon={<Layers className="h-8 w-8" />} title="No categories yet" text="Create a category such as Shampoo or Soaps, then add products to it.">
            <AddCategoryButton size="lg" />
          </Empty>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
            {categories.slice(0, 8).map((c) => (
              <CategoryCard key={c.id} category={c} />
            ))}
          </div>
        )}
      </section>

      {products.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-xl font-bold">Recently updated</h2>
          <ProductGrid>
            {products.map((p) => (
              <ProductCard key={p.id} product={p} categories={options} showCategory />
            ))}
          </ProductGrid>
        </section>
      )}
    </div>
  )
}

function Stat({ icon, value, label }: { icon: React.ReactNode; value: number; label: string }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm">
      <span className="grid h-11 w-11 place-items-center rounded-xl bg-primary-soft text-primary">{icon}</span>
      <div>
        <p className="text-2xl font-extrabold tabular-nums leading-none">{value}</p>
        <p className="mt-1 text-sm text-muted-foreground">{label}</p>
      </div>
    </div>
  )
}
