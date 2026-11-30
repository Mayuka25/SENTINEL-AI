'use client'

import { AlertTriangle, CheckCircle2, ClipboardList, Cpu, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useSimulation } from './simulation-provider'

type Tone = 'primary' | 'success' | 'warning' | 'danger'

const TONES: Record<Tone, { text: string; ring: string; bar: string }> = {
  primary: { text: 'text-primary', ring: 'border-primary/25 bg-primary/10', bar: 'bg-primary' },
  success: { text: 'text-success', ring: 'border-success/25 bg-success/10', bar: 'bg-success' },
  warning: { text: 'text-warning', ring: 'border-warning/30 bg-warning/10', bar: 'bg-warning' },
  danger: { text: 'text-danger', ring: 'border-danger/40 bg-danger/10', bar: 'bg-danger' },
}

function StatCard({
  label,
  value,
  caption,
  icon: Icon,
  tone,
  fill,
}: {
  label: string
  value: number
  caption: string
  icon: LucideIcon
  tone: Tone
  fill: number
}) {
  const t = TONES[tone]
  return (
    <div className="glass hud-corners overflow-hidden rounded-xl p-5">
      <div className="flex items-start justify-between">
        <p className="font-mono text-[10px] tracking-[0.22em] text-muted-foreground uppercase">{label}</p>
        <span className={cn('flex size-9 items-center justify-center rounded-lg border', t.ring)}>
          <Icon className={cn('size-4', t.text)} aria-hidden />
        </span>
      </div>
      <p className={cn('mt-3 font-mono text-4xl font-semibold tabular-nums', t.text)}>
        {String(value).padStart(2, '0')}
      </p>
      <p className="mt-1 text-xs text-muted-foreground">{caption}</p>
      <div className="mt-4 h-1 overflow-hidden rounded-full bg-muted" aria-hidden>
        <div className={cn('h-full rounded-full transition-all duration-700', t.bar)} style={{ width: `${fill}%` }} />
      </div>
    </div>
  )
}

export function StatCards() {
  const { state } = useSimulation()
  const machines = Object.values(state.machines)
  const total = machines.length
  const operational = machines.filter((m) => m.status === 'running').length
  const alerts = machines.filter((m) => m.status === 'warning' || m.status === 'critical').length
  const criticals = machines.filter((m) => m.status === 'critical').length
  const incidents = state.incidents.length

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard label="Total Machines" value={total} caption="Connected via OPC-UA" icon={Cpu} tone="primary" fill={100} />
      <StatCard
        label="Operational"
        value={operational}
        caption={`${Math.round((operational / total) * 100)}% fleet availability`}
        icon={CheckCircle2}
        tone={operational === total ? 'success' : 'warning'}
        fill={(operational / total) * 100}
      />
      <StatCard
        label="Active Alerts"
        value={alerts}
        caption={alerts ? `${criticals} critical · ${alerts - criticals} warning` : 'No anomalies detected'}
        icon={AlertTriangle}
        tone={criticals ? 'danger' : alerts ? 'warning' : 'success'}
        fill={(alerts / total) * 100}
      />
      <StatCard
        label="Incidents Today"
        value={incidents}
        caption={incidents ? 'Logged & tracked by agent' : 'Zero-incident shift'}
        icon={ClipboardList}
        tone={incidents ? 'warning' : 'primary'}
        fill={Math.min(100, incidents * 25)}
      />
    </div>
  )
}
