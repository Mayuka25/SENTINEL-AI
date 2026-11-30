'use client'

import { ChevronRight, Flame, Gauge, Thermometer, Waves, Zap, type LucideIcon } from 'lucide-react'
import { MACHINE_IDS, SENSOR_META, THRESHOLDS } from '@/lib/sentinel/config'
import { levelFor } from '@/lib/sentinel/engine'
import type { Machine, MachineId, SensorKey } from '@/lib/sentinel/types'
import { cn } from '@/lib/utils'
import { MACHINE_ICONS, STATUS_META, StatusBadge } from './primitives'
import { useSimulation } from './simulation-provider'

export const SENSOR_ICONS: Record<SensorKey, LucideIcon> = {
  temperature: Thermometer,
  vibration: Waves,
  current: Zap,
  gas: Flame,
}

export function sensorLevel(machine: Machine, key: SensorKey) {
  if (key === 'current') {
    const ratio = machine.readings.current / machine.ratedCurrent
    return ratio >= 0.95 ? 'critical' : ratio >= 0.8 ? 'warning' : 'normal'
  }
  return levelFor(key, machine.readings[key])
}

export function sensorFill(machine: Machine, key: SensorKey) {
  const max = key === 'current' ? machine.ratedCurrent : THRESHOLDS[key].critical * 1.15
  return Math.min(100, (machine.readings[key] / max) * 100)
}

const LEVEL_STYLES = {
  normal: { text: 'text-foreground', bar: 'bg-primary' },
  warning: { text: 'text-warning', bar: 'bg-warning' },
  critical: { text: 'text-danger', bar: 'bg-danger' },
}

function Metric({ machine, sensor }: { machine: Machine; sensor: SensorKey }) {
  const Icon = SENSOR_ICONS[sensor]
  const meta = SENSOR_META[sensor]
  const level = machine.isolated ? 'normal' : sensorLevel(machine, sensor)
  const style = LEVEL_STYLES[level]
  const value = machine.readings[sensor]
  return (
    <div className="rounded-lg border border-border bg-background/40 p-3">
      <div className="flex items-center gap-1.5 text-muted-foreground">
        <Icon className="size-3.5" aria-hidden />
        <span className="font-mono text-[10px] tracking-[0.14em] uppercase">{meta.label}</span>
      </div>
      <p className={cn('mt-1.5 font-mono text-lg font-medium tabular-nums', style.text)}>
        {sensor === 'vibration' ? value.toFixed(2) : value.toFixed(1)}
        <span className="ml-1 text-[11px] text-muted-foreground">{meta.unit}</span>
      </p>
      <div className="mt-2 h-1 overflow-hidden rounded-full bg-muted" aria-hidden>
        <div
          className={cn('h-full rounded-full transition-all duration-700', style.bar)}
          style={{ width: `${sensorFill(machine, sensor)}%` }}
        />
      </div>
    </div>
  )
}

export function MachineCard({ machine, onSelect }: { machine: Machine; onSelect: () => void }) {
  const Icon = MACHINE_ICONS[machine.kind]
  const meta = STATUS_META[machine.status]
  return (
    <article
      className={cn('glass hud-corners flex flex-col rounded-xl p-5 transition-shadow duration-500', meta.glow)}
      aria-label={`${machine.id} ${machine.name}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className={cn('flex size-10 items-center justify-center rounded-lg border', meta.border, meta.bg)}>
            <Icon className={cn('size-5', meta.text)} aria-hidden />
          </span>
          <div>
            <p className="font-mono text-[10px] tracking-[0.2em] text-primary">{machine.id}</p>
            <h3 className="text-sm font-semibold">{machine.name}</h3>
          </div>
        </div>
        <StatusBadge status={machine.status} />
      </div>
      <p className="mt-2 font-mono text-[10px] text-muted-foreground">
        {machine.zone} · {machine.model}
      </p>

      <div className="mt-4 grid grid-cols-2 gap-2.5">
        {(['temperature', 'vibration', 'current', 'gas'] as const).map((s) => (
          <Metric key={s} machine={machine} sensor={s} />
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 font-mono text-[10px] text-muted-foreground">
          <Gauge className="size-3.5" aria-hidden />
          {machine.fault ? 'FAULT ACTIVE' : machine.isolated ? 'DE-ENERGISED' : 'WITHIN ENVELOPE'}
        </span>
        <button
          type="button"
          onClick={onSelect}
          className="inline-flex items-center gap-1 rounded-md border border-primary/30 bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary transition-colors hover:bg-primary/20"
        >
          View Details
          <ChevronRight className="size-3.5" aria-hidden />
        </button>
      </div>
    </article>
  )
}

export function MachineGrid({ onSelectMachine }: { onSelectMachine: (id: MachineId) => void }) {
  const { state } = useSimulation()
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-4">
      {MACHINE_IDS.map((id) => (
        <MachineCard key={id} machine={state.machines[id]} onSelect={() => onSelectMachine(id)} />
      ))}
    </div>
  )
}
