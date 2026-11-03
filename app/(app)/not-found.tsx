import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'

export default function NotFound() {
  return (
    <div className="mx-auto max-w-sm space-y-4 py-20 text-center">
      <h1 className="text-2xl font-extrabold">Not found</h1>
      <p className="text-sm text-muted-foreground">This page or category doesn’t exist any more.</p>
      <Link href="/dashboard" className={buttonVariants({ size: 'lg' })}>
        Back to dashboard
      </Link>
    </div>
  )
}
