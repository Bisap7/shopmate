import { createClient } from '@/lib/supabase/server'
import { SignOutButton } from '@/components/sign-out'

export const metadata = { title: 'Settings' }

export default async function SettingsPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  return (
    <div className="max-w-xl space-y-5">
      <h1 className="text-3xl font-extrabold">Settings</h1>
      <section className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-sm">
        <div>
          <p className="text-sm text-muted-foreground">Signed in as</p>
          <p className="break-all text-lg font-semibold">{user?.email}</p>
        </div>
        <SignOutButton size="lg" className="w-full sm:w-auto" />
      </section>
      <p className="text-sm text-muted-foreground">
        Both authorized accounts share the same products and categories. Changes appear for the other person after they refresh or reopen a page.
      </p>
    </div>
  )
}
