'use client'

import {
  Activity,
  AlertOctagon,
  BrainCircuit,
  Boxes,
  LayoutDashboard,
  type LucideIcon,
  Settings,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useSimulation } from './simulation-provider'

export type ViewId = 'overview' | 'factory' | 'machines' | 'agent' | 'incidents' | 'safety' | 'settings'

export const NAV_ITEMS: { id: ViewId; label: string; icon: LucideIcon }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'factory', label: 'Factory Simulation', icon: Boxes },
  { id: 'machines', label: 'Machine Monitoring', icon: Activity },
  { id: 'agent', label: 'AI Agent Activity', icon: BrainCircuit },
  { id: 'incidents', label: 'Incident Reports', icon: AlertOctagon },
  { id: 'safety', label: 'Safety & Controls', icon: ShieldAlert },
  { id: 'settings', label: 'Settings', icon: Settings },
]

function useNavBadges(): Partial<Record<ViewId, number>> {
  const { state } = useSimulation()
  const alerts = Object.values(state.machines).filter((m) => m.status === 'warning' || m.status === 'critical').length
  const openIncidents = state.incidents.filter((i) => i.verification !== 'Verified').length
  return { machines: alerts, incidents: openIncidents }
}

export function Sidebar({ view, onNavigate }: { view: ViewId; onNavigate: (v: ViewId) => void }) {
  const badges = useNavBadges()
  const { state } = useSimulation()
  const agentOnline = state.settings.agentEnabled && !state.emergency

  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar backdrop-blur-xl lg:flex">
      <div className="flex items-center gap-3 px-5 py-5">
        <div className="relative flex size-10 items-center justify-center rounded-lg border border-primary/40 bg-primary/10 shadow-[0_0_24px_-6px_var(--color-primary)]">
          <ShieldCheck className="size-5 text-primary" aria-hidden />
        </div>
        <div>
          <p className="text-sm font-bold tracking-[0.2em] text-foreground">SENTINEL AI</p>
          <p className="font-mono text-[10px] tracking-wider text-muted-foreground">AUTONOMOUS INDUSTRIAL INTEL</p>
        </div>
      </div>

      <nav aria-label="Primary" className="flex-1 px-3 pt-2">
        <p className="px-3 pb-2 font-mono text-[10px] tracking-[0.22em] text-muted-foreground">NAVIGATION</p>
        <ul className="flex flex-col gap-1">
          {NAV_ITEMS.map((item) => {
            const active = item.id === view
            const badge = badges[item.id]
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'group relative flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm transition-colors',
                    active
                      ? 'bg-sidebar-accent text-foreground'
                      : 'text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground',
                  )}
                >
                  {active && (
                    <span
                      className="absolute top-1/2 left-0 h-5 w-0.5 -translate-y-1/2 rounded-full bg-primary shadow-[0_0_8px_var(--color-primary)]"
                      aria-hidden
                    />
                  )}
                  <item.icon className={cn('size-4', active && 'text-primary')} aria-hidden />
                  <span className="flex-1">{item.label}</span>
                  {badge ? (
                    <span className="rounded-full bg-danger/20 px-1.5 font-mono text-[10px] text-danger">{badge}</span>
                  ) : null}
                </button>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="m-3 rounded-lg border border-border bg-secondary/50 p-4">
        <div className="flex items-center justify-between">
          <p className="font-mono text-[10px] tracking-[0.2em] text-muted-foreground">AGENT CORE</p>
          <span className={cn('size-2 rounded-full', agentOnline ? 'bg-success animate-pulse' : 'bg-danger')} />
        </div>
        <p className="mt-2 text-sm font-medium">sentinel-agent v2.4</p>
        <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
          {agentOnline ? 'Inference · 38 ms p95' : 'Offline · actions halted'}
        </p>
      </div>
    </aside>
  )
}

export function MobileNav({ view, onNavigate }: { view: ViewId; onNavigate: (v: ViewId) => void }) {
  return (
    <nav aria-label="Primary" className="overflow-x-auto border-b border-border px-4 py-2 lg:hidden">
      <ul className="flex gap-1">
        {NAV_ITEMS.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={item.id === view ? 'page' : undefined}
              className={cn(
                'flex items-center gap-2 rounded-md px-3 py-2 text-xs whitespace-nowrap',
                item.id === view ? 'bg-primary/10 text-primary' : 'text-muted-foreground',
              )}
            >
              <item.icon className="size-3.5" aria-hidden />
              {item.label}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  )
}
