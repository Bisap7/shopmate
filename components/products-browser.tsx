'use client'

import { useMemo, useState } from 'react'
import { Search, SearchX, Package, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/field'
import { ProductCard, ProductGrid } from '@/components/product-card'
import { AddProductButton } from '@/components/add-buttons'
import type { CategoryOption, Product } from '@/lib/types'

export function ProductsBrowser({
  products,
  categories,
  initialQuery = '',
  initialCategory = 'all',
}: {
  products: Product[]
  categories: CategoryOption[]
  initialQuery?: string
  initialCategory?: string
}) {
  const [q, setQ] = useState(initialQuery)
  const [cat, setCat] = useState(categories.some((c) => c.id === initialCategory) ? initialCategory : 'all')

  const filtered = useMemo(() => {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean)
    return products.filter((p) => {
      if (cat !== 'all' && p.category_id !== cat) return false
      const hay = `${p.name} ${p.brand ?? ''} ${p.categories?.name ?? ''}`.toLowerCase()
      return terms.every((t) => hay.includes(t))
    })
  }, [products, q, cat])

  return (
    <div>
      <div className="sticky top-0 z-30 -mx-4 mb-4 flex gap-2 bg-background/95 px-4 pb-3 pt-2 backdrop-blur lg:static lg:mx-0 lg:px-0 lg:pt-0">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search products, brands, categories"
            aria-label="Search products"
            className="h-12 w-full rounded-xl border border-border bg-card pl-11 pr-11 text-base outline-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:ring-2 focus:ring-primary/25"
          />
          {q && (
            <button
              type="button"
              onClick={() => setQ('')}
              aria-label="Clear search"
              className="absolute right-1.5 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-muted-foreground hover:bg-muted"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <Select value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Filter by category" className="w-36 sm:w-52">
          <option value="all">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
      </div>

      {products.length === 0 ? (
        <Empty icon={<Package className="h-8 w-8" />} title="No products yet" text="Add your first product to start building your price list.">
          <AddProductButton categories={categories} size="lg" />
        </Empty>
      ) : filtered.length === 0 ? (
        <Empty
          icon={<SearchX className="h-8 w-8" />}
          title="No products match"
          text={q.trim() ? `Nothing found for “${q.trim()}”. Check the spelling or try a shorter word.` : 'This category has no products yet.'}
        >
          <Button
            variant="outline"
            size="lg"
            onClick={() => {
              setQ('')
              setCat('all')
            }}
          >
            Clear search
          </Button>
        </Empty>
      ) : (
        <>
          <p className="mb-3 text-sm font-medium text-muted-foreground">
            {filtered.length} {filtered.length === 1 ? 'product' : 'products'}
          </p>
          <ProductGrid>
            {filtered.map((p) => (
              <ProductCard key={p.id} product={p} categories={categories} showCategory />
            ))}
          </ProductGrid>
        </>
      )}
    </div>
  )
}

export function Empty({
  icon,
  title,
  text,
  children,
}: {
  icon: React.ReactNode
  title: string
  text: string
  children?: React.ReactNode
}) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
      <span className="grid h-14 w-14 place-items-center rounded-full bg-muted text-muted-foreground">{icon}</span>
      <h2 className="text-lg font-bold">{title}</h2>
      <p className="max-w-sm text-sm text-muted-foreground">{text}</p>
      {children && <div className="mt-2">{children}</div>}
    </div>
  )
}
