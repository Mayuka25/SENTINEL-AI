'use client'

import { Flame, Power, PowerOff, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import {
  Area,
  AreaChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import { MACHINE_COLORS, SENSOR_META, THRESHOLDS } from '@/lib/sentinel/config'
import type { MachineId } from '@/lib/sentinel/types'
import { cn } from '@/lib/utils'

import { SENSOR_ICONS, sensorFill, sensorLevel } from './machine-cards'
import { MACHINE_ICONS, STATUS_META, StatusBadge } from './primitives'
import { useSimulation } from './simulation-provider'

const LEVEL_TEXT = {
  normal: 'text-foreground',
  warning: 'text-warning',
  critical: 'text-danger',
}

export function MachineDetailDialog({
  machineId,
  onClose,
}: {
  machineId: MachineId | null
  onClose: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const { state, actions } = useSimulation()

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return

    if (machineId && !dialog.open) dialog.showModal()
    if (!machineId && dialog.open) dialog.close()
  }, [machineId])

  const machine = machineId ? state.machines[machineId] : null
  const Icon = machine ? MACHINE_ICONS[machine.kind] : null

  const history = machineId
    ? state.history.temperature.map((p) => ({
        time: p.time,
        value: p[machineId],
      }))
    : []

  const incidents = machineId
    ? state.incidents.filter((i) => i.machineId === machineId)
    : []

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      aria-labelledby="machine-dialog-title"
      className="m-auto w-[min(920px,calc(100vw-2rem))] max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-2xl border border-primary/20 bg-popover p-0 text-foreground backdrop:bg-black/70 backdrop:backdrop-blur-sm"
    >
      {machine && Icon && (
        <div className="flex flex-col">
          <header className="flex items-start justify-between gap-4 border-b border-border p-6">
            <div className="flex items-center gap-4">
              <span
                className={cn(
                  'flex size-12 items-center justify-center rounded-xl border',
                  STATUS_META[machine.status].border,
                  STATUS_META[machine.status].bg,
                )}
              >
                <Icon
                  className={cn('size-6', STATUS_META[machine.status].text)}
                  aria-hidden
                />
              </span>

              <div>
                <p className="font-mono text-[11px] tracking-[0.2em] text-primary">
                  {machine.id}
                </p>

                <h2
                  id="machine-dialog-title"
                  className="text-lg font-semibold"
                >
                  {machine.name}
                </h2>

                <p className="font-mono text-[11px] text-muted-foreground">
                  {machine.zone} · {machine.model} · {machine.ratedPower}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <StatusBadge status={machine.status} />

              <button
                type="button"
                onClick={onClose}
                className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                aria-label="Close details"
              >
                <X className="size-5" />
              </button>
            </div>
          </header>

          <div className="grid gap-6 p-6 lg:grid-cols-[1fr_280px]">
            <div className="flex flex-col gap-6">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {(['temperature', 'vibration', 'current', 'gas'] as const).map(
                  (key) => {
                    const SIcon = SENSOR_ICONS[key]
                    const level = machine.isolated
                      ? 'normal'
                      : sensorLevel(machine, key)

                    return (
                      <div
                        key={key}
                        className="rounded-lg border border-border bg-background/50 p-3"
                      >
                        <p className="flex items-center gap-1.5 font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
                          <SIcon className="size-3.5" aria-hidden />
                          {SENSOR_META[key].label}
                        </p>

                        <p
                          className={cn(
                            'mt-2 font-mono text-2xl tabular-nums',
                            LEVEL_TEXT[level],
                          )}
                        >
                          {key === 'vibration'
                            ? machine.readings[key].toFixed(2)
                            : machine.readings[key].toFixed(1)}
                        </p>

                        <p className="font-mono text-[10px] text-muted-foreground">
                          {SENSOR_META[key].unit} · baseline{' '}
                          {machine.baseline[key]}
                        </p>

                        <div
                          className="mt-2 h-1 rounded-full bg-muted"
                          aria-hidden
                        >
                          <div
                            className={cn(
                              'h-full rounded-full transition-all',
                              level === 'critical'
                                ? 'bg-danger'
                                : level === 'warning'
                                  ? 'bg-warning'
                                  : 'bg-primary',
                            )}
                            style={{
                              width: `${sensorFill(machine, key)}%`,
                            }}
                          />
                        </div>
                      </div>
                    )
                  },
                )}
              </div>

              <div className="rounded-lg border border-border bg-background/50 p-4">
                <p className="mb-3 font-mono text-[10px] tracking-[0.2em] text-muted-foreground">
                  TEMPERATURE TREND · LAST {history.length} SAMPLES
                </p>

                <div className="h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={history}
                      margin={{ top: 4, right: 8, left: -16, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient
                          id="detailFill"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="0%"
                            stopColor={MACHINE_COLORS[machine.id]}
                            stopOpacity={0.35}
                          />
                          <stop
                            offset="100%"
                            stopColor={MACHINE_COLORS[machine.id]}
                            stopOpacity={0}
                          />
                        </linearGradient>
                      </defs>

                      <XAxis
                        dataKey="time"
                        tick={{ fill: '#7f90a6', fontSize: 10 }}
                        tickLine={false}
                        axisLine={false}
                        minTickGap={40}
                      />

                      <YAxis
                        tick={{ fill: '#7f90a6', fontSize: 10 }}
                        tickLine={false}
                        axisLine={false}
                        domain={[20, 'auto']}
                      />

                      <Tooltip
                        contentStyle={{
                          background: '#0d1520',
                          border: '1px solid rgba(34,211,238,0.2)',
                          borderRadius: 8,
                          fontSize: 12,
                        }}
                        labelStyle={{ color: '#7f90a6' }}
                      />

                      <ReferenceLine
                        y={THRESHOLDS.temperature.warning}
                        stroke="#f59e0b"
                        strokeDasharray="4 4"
                      />

                      <ReferenceLine
                        y={THRESHOLDS.temperature.critical}
                        stroke="#ef4444"
                        strokeDasharray="4 4"
                      />

                      <Area
                        type="monotone"
                        dataKey="value"
                        name="°C"
                        stroke={MACHINE_COLORS[machine.id]}
                        strokeWidth={2}
                        fill="url(#detailFill)"
                        isAnimationActive={false}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            <aside className="flex flex-col gap-4">
              <div className="rounded-lg border border-border bg-background/50 p-4">
                <p className="font-mono text-[10px] tracking-[0.2em] text-muted-foreground">
                  CONTROLS
                </p>

                <div className="mt-3 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => actions.injectFault(machine.id, 'overheat')}
                    disabled={machine.isolated || !!machine.fault}
                    className="inline-flex items-center justify-center gap-2 rounded-md border border-warning/40 bg-warning/10 px-3 py-2 text-sm text-warning transition-colors hover:bg-warning/20 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Flame className="size-4" aria-hidden />
                    {machine.fault ? 'Overheat Active' : 'Inject Overheat'}
                  </button>

                  {machine.isolated ? (
                    <button
                      type="button"
                      onClick={() => actions.restore(machine.id)}
                      disabled={state.emergency}
                      className="inline-flex items-center justify-center gap-2 rounded-md border border-success/40 bg-success/10 px-3 py-2 text-sm text-success transition-colors hover:bg-success/20 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Power className="size-4" aria-hidden />
                      Restore Machine
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => actions.isolate(machine.id)}
                      className="inline-flex items-center justify-center gap-2 rounded-md border border-danger/40 bg-danger/10 px-3 py-2 text-sm text-danger transition-colors hover:bg-danger/20"
                    >
                      <PowerOff className="size-4" aria-hidden />
                      Isolate Machine
                    </button>
                  )}
                </div>
              </div>

              <dl className="grid grid-cols-2 gap-3 rounded-lg border border-border bg-background/50 p-4 text-xs">
                <div>
                  <dt className="font-mono text-[10px] text-muted-foreground">
                    RATED CURRENT
                  </dt>
                  <dd className="mt-0.5 font-mono">
                    {machine.ratedCurrent} A
                  </dd>
                </div>

                <div>
                  <dt className="font-mono text-[10px] text-muted-foreground">
                    TEMP LIMIT
                  </dt>
                  <dd className="mt-0.5 font-mono">
                    {THRESHOLDS.temperature.critical} °C
                  </dd>
                </div>

                <div>
                  <dt className="font-mono text-[10px] text-muted-foreground">
                    VIB LIMIT
                  </dt>
                  <dd className="mt-0.5 font-mono">
                    {THRESHOLDS.vibration.critical} mm/s
                  </dd>
                </div>

                <div>
                  <dt className="font-mono text-[10px] text-muted-foreground">
                    GAS LIMIT
                  </dt>
                  <dd className="mt-0.5 font-mono">
                    {THRESHOLDS.gas.critical} ppm
                  </dd>
                </div>
              </dl>

              <div className="rounded-lg border border-border bg-background/50 p-4">
                <p className="font-mono text-[10px] tracking-[0.2em] text-muted-foreground">
                  INCIDENT HISTORY
                </p>

                {incidents.length === 0 ? (
                  <p className="mt-2 text-xs text-muted-foreground">
                    No incidents recorded for this asset.
                  </p>
                ) : (
                  <ul className="mt-2 flex flex-col gap-2">
                    {incidents.slice(0, 4).map((i) => (
                      <li
                        key={i.id}
                        className="flex items-center justify-between text-xs"
                      >
                        <span className="font-mono text-primary">
                          {i.id}
                        </span>
                        <span className="text-muted-foreground">
                          {i.verification}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </aside>
          </div>
        </div>
      )}
    </dialog>
  )
}