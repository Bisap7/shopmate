'use client'

import { useState } from 'react'
import { Pencil } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Modal } from '@/components/ui/modal'
import { ProductFormModal } from '@/components/product-form'
import { formatPrice } from '@/lib/utils'
import type { CategoryOption, Product } from '@/lib/types'

export function ProductGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">{children}</div>
}

export function ProductCard({
  product,
  categories,
  showCategory = false,
}: {
  product: Product
  categories: CategoryOption[]
  showCategory?: boolean
}) {
  const [view, setView] = useState(false)
  const [edit, setEdit] = useState(false)
  const open = () => setView(true)

  return (
    <>
      <article className="relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div
          role="button"
          tabIndex={0}
          onClick={open}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              open()
            }
          }}
          className="flex flex-1 cursor-pointer flex-col rounded-2xl text-left outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        >
          <div className="aspect-square w-full overflow-hidden bg-muted">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={product.image_url} alt={product.name} loading="lazy" decoding="async" className="h-full w-full object-cover" />
          </div>
          <div className="flex flex-1 flex-col gap-0.5 p-3">
            <h3 className="line-clamp-2 text-sm font-semibold leading-snug sm:text-base">{product.name}</h3>
            {product.brand && <p className="truncate text-xs text-muted-foreground sm:text-sm">{product.brand}</p>}
            {showCategory && product.categories?.name && (
              <p className="truncate text-xs text-muted-foreground">{product.categories.name}</p>
            )}
            <p className="mt-auto pt-2 text-xl font-extrabold tabular-nums text-primary sm:text-2xl">
              {formatPrice(product.selling_price)}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setEdit(true)}
          aria-label={`Edit ${product.name}`}
          className="absolute right-2 top-2 grid h-10 w-10 place-items-center rounded-full bg-card/95 text-foreground shadow transition hover:bg-card"
        >
          <Pencil className="h-4 w-4" />
        </button>
      </article>

      {view && (
        <Modal open onOpenChange={(o) => !o && setView(false)} title={product.name}>
          <ProductDetail
            product={product}
            onEdit={() => {
              setView(false)
              setEdit(true)
            }}
          />
        </Modal>
      )}
      {edit && <ProductFormModal product={product} categories={categories} onClose={() => setEdit(false)} />}
    </>
  )
}

function ProductDetail({ product, onEdit }: { product: Product; onEdit: () => void }) {
  const profit = product.purchase_price != null ? product.selling_price - product.purchase_price : null
  return (
    <div className="space-y-4">
      <div className="aspect-square w-full overflow-hidden rounded-2xl bg-muted">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={product.image_url} alt={product.name} className="h-full w-full object-cover" />
      </div>
      <div>
        <p className="text-sm font-medium text-muted-foreground">Selling price</p>
        <p className="text-4xl font-extrabold tabular-nums text-primary">{formatPrice(product.selling_price)}</p>
      </div>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
        {product.categories?.name && <Info label="Category" value={product.categories.name} />}
        {product.brand && <Info label="Brand" value={product.brand} />}
        {product.purchase_price != null && <Info label="Purchase price" value={formatPrice(product.purchase_price)} />}
        {profit !== null && (
          <Info label="Profit per item" value={`${profit < 0 ? '−' : ''}${formatPrice(Math.abs(profit))}`} />
        )}
      </dl>
      {product.description && <p className="text-sm leading-relaxed text-muted-foreground">{product.description}</p>}
      <Button variant="outline" size="lg" className="w-full" onClick={onEdit}>
        <Pencil className="h-4 w-4" />
        Edit product
      </Button>
    </div>
  )
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-semibold">{value}</dd>
    </div>
  )
}
