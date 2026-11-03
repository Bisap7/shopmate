'use client'

import { Button } from '@/components/ui/button'

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-sm space-y-4 py-20 text-center">
      <h1 className="text-2xl font-extrabold">Something went wrong</h1>
      <p className="text-sm text-muted-foreground">{error.message || 'The page could not be loaded.'}</p>
      <Button size="lg" onClick={reset}>
        Try again
      </Button>
    </div>
  )
}
