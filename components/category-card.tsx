import Link from 'next/link'
import { Tag } from 'lucide-react'
import type { CategoryWithCount } from '@/lib/types'

export function CategoryCard({ category }: { category: CategoryWithCount }) {
  const count = category.products?.[0]?.count ?? 0
  return (
    <Link
      href={`/categories/${category.id}`}
      className="group overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
    >
      <div className="aspect-[4/3] w-full overflow-hidden bg-muted">
        {category.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={category.image_url} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
        ) : (
          <div className="grid h-full w-full place-items-center text-muted-foreground">
            <Tag className="h-8 w-8" />
          </div>
        )}
      </div>
      <div className="p-3">
        <h3 className="truncate font-semibold">{category.name}</h3>
        <p className="text-sm text-muted-foreground">
          {count} {count === 1 ? 'product' : 'products'}
        </p>
      </div>
    </Link>
  )
}
