'use client'

import { LineChart as LineChartIcon } from 'lucide-react'
import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { MACHINE_COLORS, MACHINE_IDS, SENSOR_META, THRESHOLDS } from '@/lib/sentinel/config'
import type { ChartSensorKey, HistoryPoint } from '@/lib/sentinel/types'
import { Panel } from './primitives'
import { useSimulation } from './simulation-provider'

const AXIS_TICK = { fill: '#7f90a6', fontSize: 10, fontFamily: 'var(--font-geist-mono)' }

function SensorChart({ sensor, data }: { sensor: ChartSensorKey; data: HistoryPoint[] }) {
  const meta = SENSOR_META[sensor]
  const limits = sensor === 'current' ? null : THRESHOLDS[sensor]
  const latest = data[data.length - 1]
  return (
    <div className="rounded-lg border border-border bg-background/40 p-4">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <p className="font-mono text-[10px] tracking-[0.2em] text-muted-foreground uppercase">{meta.label} History</p>
          <p className="text-xs text-muted-foreground">{meta.unit} · rolling 30 samples</p>
        </div>
        {limits && (
          <div className="flex gap-3 font-mono text-[10px]">
            <span className="text-warning">WARN {limits.warning}</span>
            <span className="text-danger">CRIT {limits.critical}</span>
          </div>
        )}
      </div>
      <div className="h-52">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 6, right: 8, left: -18, bottom: 0 }}>
            <CartesianGrid stroke="rgba(148,190,230,0.07)" vertical={false} />
            <XAxis dataKey="time" tick={AXIS_TICK} tickLine={false} axisLine={false} minTickGap={48} />
            <YAxis tick={AXIS_TICK} tickLine={false} axisLine={false} width={44} domain={['auto', 'auto']} />
            <Tooltip
              contentStyle={{
                background: '#0d1520',
                border: '1px solid rgba(34,211,238,0.2)',
                borderRadius: 8,
                fontSize: 12,
              }}
              labelStyle={{ color: '#7f90a6', fontFamily: 'var(--font-geist-mono)' }}
            />
            {limits && <ReferenceLine y={limits.warning} stroke="#f59e0b" strokeDasharray="4 4" strokeOpacity={0.7} />}
            {limits && <ReferenceLine y={limits.critical} stroke="#ef4444" strokeDasharray="4 4" strokeOpacity={0.7} />}
            {MACHINE_IDS.map((id) => (
              <Line
                key={id}
                type="monotone"
                dataKey={id}
                stroke={MACHINE_COLORS[id]}
                strokeWidth={1.8}
                dot={false}
                isAnimationActive={false}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
      {latest && (
        <ul className="mt-3 grid grid-cols-4 gap-2">
          {MACHINE_IDS.map((id) => (
            <li key={id} className="flex flex-col">
              <span className="flex items-center gap-1.5 font-mono text-[10px] text-muted-foreground">
                <span className="size-2 rounded-full" style={{ background: MACHINE_COLORS[id] }} aria-hidden />
                {id}
              </span>
              <span className="font-mono text-xs tabular-nums">{latest[id]}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export function SensorCharts() {
  const { state } = useSimulation()
  return (
    <Panel
      title="Live Sensor Analytics"
      eyebrow="Telemetry Stream"
      icon={LineChartIcon}
      actions={
        <span className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] text-success">
          <span className="size-1.5 animate-pulse rounded-full bg-success" aria-hidden /> STREAMING
        </span>
      }
    >
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <SensorChart sensor="temperature" data={state.history.temperature} />
        <SensorChart sensor="vibration" data={state.history.vibration} />
        <SensorChart sensor="current" data={state.history.current} />
      </div>
    </Panel>
  )
}
