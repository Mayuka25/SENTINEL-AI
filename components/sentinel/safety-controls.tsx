'use client'

import { OctagonX, Power, ShieldAlert, ShieldCheck, ShieldOff, ShieldX } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Panel, Toggle } from './primitives'
import { useSimulation } from './simulation-provider'

function useSafetyStatus() {
  const { state } = useSimulation()
  const statuses = Object.values(state.machines).map((m) => m.status)
  if (state.emergency)
    return { label: 'EMERGENCY STOP', detail: 'All machines de-energised', icon: ShieldX, tone: 'danger' as const }
  if (!state.settings.agentEnabled)
    return { label: 'AGENT OFFLINE', detail: 'Manual supervision required', icon: ShieldOff, tone: 'warning' as const }
  if (statuses.includes('critical'))
    return { label: 'HAZARD ACTIVE', detail: 'Critical fault in progress', icon: ShieldAlert, tone: 'danger' as const }
  if (statuses.includes('warning'))
    return { label: 'ELEVATED RISK', detail: 'Anomaly under observation', icon: ShieldAlert, tone: 'warning' as const }
  return { label: 'SAFE', detail: 'All interlocks healthy · SIL 2', icon: ShieldCheck, tone: 'success' as const }
}

const TONE = {
  success: 'border-success/40 bg-success/10 text-success',
  warning: 'border-warning/40 bg-warning/10 text-warning',
  danger: 'border-danger/50 bg-danger/10 text-danger',
}

export function SafetyStatus() {
  const status = useSafetyStatus()
  return (
    <div className={cn('flex items-center gap-4 rounded-lg border p-4 transition-colors', TONE[status.tone])} aria-live="polite">
      <status.icon className="size-8 shrink-0" aria-hidden />
      <div>
        <p className="font-mono text-[10px] tracking-[0.2em] opacity-80">SAFETY STATUS</p>
        <p className="font-mono text-lg font-semibold tracking-[0.12em]">{status.label}</p>
        <p className="text-xs opacity-80">{status.detail}</p>
      </div>
    </div>
  )
}

export function SafetyControls() {
  const { state, actions } = useSimulation()
  const { settings } = state
  const killEngaged = !settings.agentEnabled

  return (
    <Panel title="Safety & Controls" eyebrow="Interlocks" icon={ShieldAlert}>
      <div className="flex flex-col gap-5">
        <SafetyStatus />

        <div className="rounded-lg border border-danger/30 bg-danger/5 p-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold">AI Agent Kill Switch</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Immediately revokes the agent&apos;s actuation rights. Sensors keep streaming.
              </p>
            </div>
            <button
              type="button"
              onClick={actions.toggleAgent}
              aria-pressed={killEngaged}
              className={cn(
                'group relative flex size-16 shrink-0 items-center justify-center rounded-full border-4 transition-all',
                killEngaged
                  ? 'border-danger bg-danger text-white shadow-[0_0_30px_-2px_var(--color-danger)]'
                  : 'border-danger/60 bg-background text-danger hover:bg-danger/15',
              )}
              aria-label={killEngaged ? 'Release kill switch and re-arm agent' : 'Engage kill switch'}
            >
              <Power className="size-6" aria-hidden />
            </button>
          </div>
          <p className={cn('mt-3 font-mono text-[10px] tracking-[0.2em]', killEngaged ? 'text-danger' : 'text-muted-foreground')}>
            {killEngaged ? '● KILL SWITCH ENGAGED · AGENT OFFLINE' : '○ KILL SWITCH ARMED · AGENT ONLINE'}
          </p>
        </div>

        <div className="flex flex-col gap-4 rounded-lg border border-border bg-background/40 p-4">
          <Toggle
            label="Automatic response"
            description="Agent executes containment without waiting on operators."
            checked={settings.autoResponse}
            onChange={actions.setAutoResponse}
            disabled={killEngaged}
          />
          <div className="h-px bg-border" />
          <Toggle
            label="Manual approval mode"
            description="Agent pauses after PLAN until an operator approves."
            checked={settings.manualApproval}
            onChange={actions.setManualApproval}
            disabled={killEngaged}
          />
        </div>

        <button
          type="button"
          onClick={state.emergency ? actions.releaseEmergency : actions.emergencyStop}
          aria-pressed={state.emergency}
          className={cn(
            'inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-3 font-mono text-sm font-bold tracking-[0.2em] transition-all',
            state.emergency
              ? 'border-warning/50 bg-warning/15 text-warning hover:bg-warning/25'
              : 'border-danger bg-danger/90 text-white hover:bg-danger',
          )}
        >
          <OctagonX className="size-5" aria-hidden />
          {state.emergency ? 'RELEASE EMERGENCY STOP' : 'EMERGENCY STOP · ALL MACHINES'}
        </button>
      </div>
    </Panel>
  )
}
