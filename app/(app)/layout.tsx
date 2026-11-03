import { redirect } from 'next/navigation'
import { Plus } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { BottomNav, Sidebar } from '@/components/nav'
import { AddProductButton } from '@/components/add-buttons'
import { SignOutButton } from '@/components/sign-out'
import type { CategoryOption } from '@/lib/types'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: allowed } = await supabase.rpc('is_allowed')
  if (!allowed) {
    return (
      <main className="grid min-h-dvh place-items-center px-4">
        <div className="max-w-sm space-y-4 text-center">
          <h1 className="text-2xl font-extrabold">Not authorized</h1>
          <p className="text-sm text-muted-foreground">
            {user.email} is not on the ShopMate access list. Sign in with an authorized account.
          </p>
          <SignOutButton size="lg" />
        </div>
      </main>
    )
  }

  const { data } = await supabase.from('categories').select('id,name').order('name')
  const categories = (data ?? []) as CategoryOption[]

  return (
    <div className="min-h-dvh lg:flex">
      <Sidebar categories={categories} email={user.email} />
      <main className="min-w-0 flex-1 px-4 pb-28 pt-5 lg:px-10 lg:pb-12 lg:pt-8">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
      <BottomNav />
      <AddProductButton
        categories={categories}
        label="Add product"
        size="lg"
        className="fixed bottom-[calc(5.25rem+env(safe-area-inset-bottom))] right-4 z-40 h-14 rounded-full px-5 shadow-lg lg:hidden"
      />
    </div>
  )
}
