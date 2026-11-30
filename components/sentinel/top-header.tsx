'use client'

import { BrainCircuit, Factory, OctagonX, RotateCcw } from 'lucide-react'
import { useEffect, useState } from 'react'
import { FACILITY_NAME } from '@/lib/sentinel/config'
import { cn } from '@/lib/utils'
import { useSimulation } from './simulation-provider'

function LiveClock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])
  return (
    <div className="text-right">
      <p className="font-mono text-lg leading-none font-medium tabular-nums text-foreground">
        {now.toLocaleTimeString('en-GB', { hour12: false })}
      </p>
      <p className="mt-1 font-mono text-[10px] tracking-wider text-muted-foreground uppercase">
        {now.toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' })}
      </p>
    </div>
  )
}

function useSystemStatus() {
  const { state } = useSimulation()
  const statuses = Object.values(state.machines).map((m) => m.status)
  if (state.emergency) return { label: 'EMERGENCY STOP', tone: 'danger' as const }
  if (statuses.includes('critical')) return { label: 'CRITICAL FAULT', tone: 'danger' as const }
  if (statuses.includes('warning')) return { label: 'DEGRADED', tone: 'warning' as const }
  return { label: 'OPERATIONAL', tone: 'success' as const }
}

const TONE = {
  success: 'text-success border-success/30 bg-success/10',
  warning: 'text-warning border-warning/40 bg-warning/10',
  danger: 'text-danger border-danger/50 bg-danger/10',
  primary: 'text-primary border-primary/30 bg-primary/10',
  muted: 'text-muted-foreground border-border bg-muted',
}

export function TopHeader() {
  const { state, actions } = useSimulation()
  const system = useSystemStatus()
  const agent = !state.settings.agentEnabled
    ? { label: 'OFFLINE', tone: 'danger' as const }
    : state.emergency
      ? { label: 'SUSPENDED', tone: 'muted' as const }
      : state.agent.stage !== 'idle'
        ? { label: 'RESPONDING', tone: 'warning' as const }
        : { label: 'ACTIVE', tone: 'primary' as const }

  return (
    <header className="sticky top-0 z-30 flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-border bg-background/75 px-4 py-3 backdrop-blur-xl md:px-6">
      <div className="flex items-center gap-3">
        <Factory className="size-5 text-muted-foreground" aria-hidden />
        <div>
          <p className="font-mono text-[10px] tracking-[0.22em] text-muted-foreground">INDUSTRIAL FACILITY</p>
          <h1 className="text-sm font-semibold tracking-[0.14em]">{FACILITY_NAME}</h1>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2" aria-live="polite">
        <span
          className={cn(
            'inline-flex items-center gap-2 rounded-md border px-3 py-1.5 font-mono text-[11px] tracking-[0.16em]',
            TONE[system.tone],
          )}
        >
          <span className="size-1.5 animate-pulse rounded-full bg-current" aria-hidden />
          SYSTEM: {system.label}
        </span>
        <span
          className={cn(
            'inline-flex items-center gap-2 rounded-md border px-3 py-1.5 font-mono text-[11px] tracking-[0.16em]',
            TONE[agent.tone],
          )}
        >
          <BrainCircuit className="size-3.5" aria-hidden />
          AI AGENT: {agent.label}
        </span>
      </div>

      <div className="ml-auto flex items-center gap-4">
        <LiveClock />
        <button
          type="button"
          onClick={actions.reset}
          className="hidden items-center gap-2 rounded-md border border-border bg-secondary px-3 py-2 text-xs text-muted-foreground transition-colors hover:text-foreground sm:inline-flex"
        >
          <RotateCcw className="size-3.5" aria-hidden />
          Reset
        </button>
        <button
          type="button"
          onClick={state.emergency ? actions.releaseEmergency : actions.emergencyStop}
          aria-pressed={state.emergency}
          className={cn(
            'inline-flex items-center gap-2 rounded-md border px-4 py-2 font-mono text-xs font-bold tracking-[0.18em] transition-all',
            state.emergency
              ? 'border-warning/50 bg-warning/15 text-warning hover:bg-warning/25'
              : 'border-danger bg-danger text-white shadow-[0_0_24px_-4px_var(--color-danger)] hover:bg-danger/90',
          )}
        >
          <OctagonX className="size-4" aria-hidden />
          {state.emergency ? 'RELEASE E-STOP' : 'EMERGENCY STOP'}
        </button>
      </div>
    </header>
  )
}
