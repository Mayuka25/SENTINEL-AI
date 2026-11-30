'use client'

import dynamic from 'next/dynamic'
import { ShieldCheck } from 'lucide-react'

function BootScreen() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4" role="status">
      <div className="flex size-14 items-center justify-center rounded-xl border border-primary/30 bg-primary/10">
        <ShieldCheck className="size-7 text-primary animate-pulse" aria-hidden />
      </div>
      <p className="font-mono text-xs tracking-[0.3em] text-muted-foreground">INITIALISING SENTINEL AI</p>
    </div>
  )
}

// Client-only: the simulation uses live clocks and random sensor noise.
export const CommandCenterLoader = dynamic(
  () => import('./command-center').then((m) => m.CommandCenter),
  { ssr: false, loading: BootScreen },
)
