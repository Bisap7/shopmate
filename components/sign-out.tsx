'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { LogOut } from 'lucide-react'
import { Button, type ButtonProps } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/client'

export function SignOutButton(props: ButtonProps) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  return (
    <Button
      variant="outline"
      disabled={busy}
      onClick={async () => {
        setBusy(true)
        await createClient().auth.signOut()
        router.replace('/login')
        router.refresh()
      }}
      {...props}
    >
      <LogOut className="h-4 w-4" />
      {busy ? 'Signing out…' : 'Sign out'}
    </Button>
  )
}
