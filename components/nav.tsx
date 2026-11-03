'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Layers, LayoutDashboard, Package, Settings, Tag } from 'lucide-react'
import { AddProductButton } from '@/components/add-buttons'
import { cn } from '@/lib/utils'
import type { CategoryOption } from '@/lib/types'

const items = [
  { href: '/dashboard', label: 'Dashboard', short: 'Home', icon: LayoutDashboard },
  { href: '/categories', label: 'Categories', short: 'Categories', icon: Layers },
  { href: '/products', label: 'All Products', short: 'Products', icon: Package },
  { href: '/settings', label: 'Settings', short: 'Settings', icon: Settings },
]

const isActive = (path: string, href: string) => path === href || path.startsWith(href + '/')

export function Sidebar({ categories, email }: { categories: CategoryOption[]; email?: string }) {
  const path = usePathname()
  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col gap-6 border-r border-border bg-card p-5 lg:flex">
      <Link href="/dashboard" className="flex items-center gap-2.5 px-1 text-xl font-extrabold">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-foreground">
          <Tag className="h-5 w-5" />
        </span>
        ShopMate
      </Link>
      <nav className="flex flex-col gap-1">
        {items.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              'flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold transition-colors',
              isActive(path, href) ? 'bg-primary-soft text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            )}
          >
            <Icon className="h-5 w-5" />
            {label}
          </Link>
        ))}
      </nav>
      <AddProductButton categories={categories} size="lg" className="w-full" />
      <p className="mt-auto truncate px-1 text-xs text-muted-foreground">{email}</p>
    </aside>
  )
}

export function BottomNav() {
  const path = usePathname()
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
      <ul className="grid grid-cols-4">
        {items.map(({ href, short, icon: Icon }) => (
          <li key={href}>
            <Link
              href={href}
              className={cn(
                'flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-semibold',
                isActive(path, href) ? 'text-primary' : 'text-muted-foreground'
              )}
            >
              <Icon className="h-6 w-6" />
              {short}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
