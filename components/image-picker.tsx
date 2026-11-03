'use client'

import { useRef } from 'react'
import { Camera } from 'lucide-react'
import { cn } from '@/lib/utils'

export function ImagePicker({
  preview,
  onPick,
  label = 'Add photo',
  className,
}: {
  preview: string | null
  onPick: (file: File) => void
  label?: string
  className?: string
}) {
  const ref = useRef<HTMLInputElement>(null)
  return (
    <div>
      <button
        type="button"
        onClick={() => ref.current?.click()}
        className={cn(
          'group relative grid w-full place-items-center overflow-hidden rounded-2xl border-2 border-dashed border-border bg-muted text-muted-foreground transition hover:border-primary/50',
          className ?? 'aspect-[4/3]'
        )}
      >
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="" className="h-full w-full object-cover" />
        ) : (
          <span className="flex flex-col items-center gap-1.5 text-sm font-medium">
            <Camera className="h-7 w-7" />
            {label}
          </span>
        )}
        {preview && (
          <span className="absolute bottom-2 right-2 rounded-full bg-card/95 px-3 py-1.5 text-xs font-semibold text-foreground shadow">
            Change photo
          </span>
        )}
      </button>
      <input
        ref={ref}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0]
          if (f) onPick(f)
          e.target.value = ''
        }}
      />
    </div>
  )
}
