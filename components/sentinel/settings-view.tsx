'use client'

import { Cpu, Settings, SlidersHorizontal } from 'lucide-react'
import { FACILITY_NAME, MACHINE_IDS, SENSOR_META, SPLINE_SCENE_URL, THRESHOLDS } from '@/lib/sentinel/config'
import { cn } from '@/lib/utils'
import { Panel } from './primitives'
import { useSimulation } from './simulation-provider'

const TICK_OPTIONS = [
  { ms: 750, label: 'Fast · 0.75s' },
  { ms: 1500, label: 'Normal · 1.5s' },
  { ms: 3000, label: 'Slow · 3s' },
]

export function SettingsView() {
  const { state, actions } = useSimulation()
  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
      <Panel title="Simulation" eyebrow="Runtime" icon={SlidersHorizontal}>
        <fieldset>
          <legend className="mb-3 text-sm font-medium">Sensor sampling rate</legend>
          <div className="grid grid-cols-3 gap-2">
            {TICK_OPTIONS.map((o) => (
              <button
                key={o.ms}
                type="button"
                aria-pressed={state.settings.tickMs === o.ms}
                onClick={() => actions.setTickMs(o.ms)}
                className={cn(
                  'rounded-md border px-3 py-2.5 font-mono text-xs transition-colors',
                  state.settings.tickMs === o.ms
                    ? 'border-primary/60 bg-primary/10 text-primary'
                    : 'border-border bg-background/40 text-muted-foreground hover:text-foreground',
                )}
              >
                {o.label}
              </button>
            ))}
          </div>
        </fieldset>
        <dl className="mt-6 grid grid-cols-2 gap-4 text-sm">
          <div>
            <dt className="font-mono text-[10px] tracking-[0.18em] text-muted-foreground">FACILITY</dt>
            <dd className="mt-1">{FACILITY_NAME}</dd>
          </div>
          <div>
            <dt className="font-mono text-[10px] tracking-[0.18em] text-muted-foreground">ASSETS</dt>
            <dd className="mt-1">{MACHINE_IDS.length} connected</dd>
          </div>
          <div>
            <dt className="font-mono text-[10px] tracking-[0.18em] text-muted-foreground">3D SCENE</dt>
            <dd className="mt-1">{SPLINE_SCENE_URL ? 'Spline linked' : 'Placeholder viewport'}</dd>
          </div>
          <div>
            <dt className="font-mono text-[10px] tracking-[0.18em] text-muted-foreground">PROTOCOL</dt>
            <dd className="mt-1">OPC-UA · MQTT bridge</dd>
          </div>
        </dl>
      </Panel>

      <Panel title="Alarm Thresholds" eyebrow="ISO 10816 / Site Policy" icon={Settings}>
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border">
              <th scope="col" className="pb-2 font-mono text-[10px] font-medium tracking-[0.16em] text-muted-foreground">
                SENSOR
              </th>
              <th scope="col" className="pb-2 font-mono text-[10px] font-medium tracking-[0.16em] text-warning">
                WARNING
              </th>
              <th scope="col" className="pb-2 font-mono text-[10px] font-medium tracking-[0.16em] text-danger">
                CRITICAL
              </th>
            </tr>
          </thead>
          <tbody>
            {(Object.keys(THRESHOLDS) as (keyof typeof THRESHOLDS)[]).map((k) => (
              <tr key={k} className="border-b border-border/60 last:border-0">
                <td className="py-3">{SENSOR_META[k].label}</td>
                <td className="py-3 font-mono text-xs">
                  {THRESHOLDS[k].warning} {SENSOR_META[k].unit}
                </td>
                <td className="py-3 font-mono text-xs">
                  {THRESHOLDS[k].critical} {SENSOR_META[k].unit}
                </td>
              </tr>
            ))}
            <tr>
              <td className="py-3">Current</td>
              <td className="py-3 font-mono text-xs">80% rated</td>
              <td className="py-3 font-mono text-xs">95% rated</td>
            </tr>
          </tbody>
        </table>
      </Panel>

      <Panel title="Agent Configuration" eyebrow="sentinel-agent v2.4" icon={Cpu} className="xl:col-span-2">
        <dl className="grid grid-cols-2 gap-4 text-sm md:grid-cols-4">
          {[
            ['POLICY', 'Trigger → Plan → Act → Check → Report'],
            ['ACTUATION', state.settings.agentEnabled ? 'Enabled' : 'Revoked (kill switch)'],
            ['AUTO RESPONSE', state.settings.autoResponse ? 'On' : 'Off'],
            ['APPROVAL', state.settings.manualApproval ? 'Manual sign-off' : 'Autonomous'],
          ].map(([k, v]) => (
            <div key={k} className="rounded-lg border border-border bg-background/40 p-3">
              <dt className="font-mono text-[10px] tracking-[0.18em] text-muted-foreground">{k}</dt>
              <dd className="mt-1">{v}</dd>
            </div>
          ))}
        </dl>
      </Panel>
    </div>
  )
}
