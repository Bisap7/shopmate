'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Search } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function SearchBox() {
  const router = useRouter()
  const [q, setQ] = useState('')
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        const t = q.trim()
        router.push(t ? `/products?q=${encodeURIComponent(t)}` : '/products')
      }}
      className="flex gap-2"
      role="search"
    >
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search by product, brand or category"
          aria-label="Search products"
          className="h-14 w-full rounded-2xl border border-border bg-card pl-11 pr-3 text-base shadow-sm outline-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:ring-2 focus:ring-primary/25"
        />
      </div>
      <Button type="submit" size="lg" className="h-14 rounded-2xl px-6">
        Search
      </Button>
    </form>
  )
}
