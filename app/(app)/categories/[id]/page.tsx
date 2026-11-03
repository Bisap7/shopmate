import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, Package } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { CategoryActions } from '@/components/category-actions'
import { ProductCard, ProductGrid } from '@/components/product-card'
import { AddProductButton } from '@/components/add-buttons'
import { Empty } from '@/components/products-browser'
import type { Category, CategoryOption, Product } from '@/lib/types'

export default async function CategoryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: category } = await supabase.from('categories').select('*').eq('id', id).maybeSingle()
  if (!category) notFound()

  const [{ data: prods }, { data: all }] = await Promise.all([
    supabase.from('products').select('*, categories(name)').eq('category_id', id).order('name'),
    supabase.from('categories').select('id,name').order('name'),
  ])
  const products = (prods ?? []) as unknown as Product[]
  const options = (all ?? []) as CategoryOption[]
  const cat = category as Category

  return (
    <div className="space-y-5">
      <Link href="/categories" className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" />
        Categories
      </Link>
      <header className="space-y-3">
        <div>
          <h1 className="text-3xl font-extrabold">{cat.name}</h1>
          <p className="text-muted-foreground">
            {products.length} {products.length === 1 ? 'product' : 'products'}
          </p>
        </div>
        <CategoryActions category={cat} productCount={products.length} allCategories={options} />
      </header>
      {products.length === 0 ? (
        <Empty icon={<Package className="h-8 w-8" />} title="No products here yet" text={`Add the first product to ${cat.name}.`}>
          <AddProductButton categories={options} defaultCategoryId={cat.id} size="lg" />
        </Empty>
      ) : (
        <ProductGrid>
          {products.map((p) => (
            <ProductCard key={p.id} product={p} categories={options} />
          ))}
        </ProductGrid>
      )}
    </div>
  )
}
