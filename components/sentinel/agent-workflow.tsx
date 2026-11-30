'use client'

import { BrainCircuit, Check, ClipboardCheck, Crosshair, FileText, ListChecks, Radar, type LucideIcon, X, Zap } from 'lucide-react'
import type { AgentStage } from '@/lib/sentinel/types'
import { cn } from '@/lib/utils'
import { Panel } from './primitives'
import { useSimulation } from './simulation-provider'

const STAGES: { key: Exclude<AgentStage, 'idle' | 'awaiting'>; label: string; desc: string; icon: LucideIcon }[] = [
  { key: 'trigger', label: 'TRIGGER', desc: 'Detect & ingest event', icon: Crosshair },
  { key: 'plan', label: 'PLAN', desc: 'Diagnose & plan', icon: ListChecks },
  { key: 'act', label: 'ACT', desc: 'Execute containment', icon: Zap },
  { key: 'check', label: 'CHECK', desc: 'Verify outcome', icon: ClipboardCheck },
  { key: 'report', label: 'REPORT', desc: 'File incident report', icon: FileText },
]

function stageIndex(stage: AgentStage) {
  if (stage === 'idle') return -1
  if (stage === 'awaiting') return 1
  return STAGES.findIndex((s) => s.key === stage)
}

export function AgentWorkflow() {
  const { state, actions } = useSimulation()
  const { agent, settings } = state
  const current = stageIndex(agent.stage)
  const awaiting = agent.stage === 'awaiting'
  const offline = !settings.agentEnabled || state.emergency

  const statusText = offline
    ? settings.agentEnabled
      ? 'Suspended by emergency stop'
      : 'Offline · kill switch engaged'
    : agent.stage === 'idle'
      ? 'Standby · monitoring 4 assets'
      : awaiting
        ? `Awaiting operator approval · ${agent.target}`
        : `Responding to ${agent.incidentId} on ${agent.target}`

  return (
    <Panel
      title="Autonomous AI Agent"
      eyebrow="Decision Pipeline"
      icon={BrainCircuit}
      actions={
        <span
          className={cn(
            'inline-flex items-center gap-2 rounded-md border px-2.5 py-1 font-mono text-[10px] tracking-[0.16em]',
            offline
              ? 'border-danger/40 bg-danger/10 text-danger'
              : agent.stage === 'idle'
                ? 'border-primary/30 bg-primary/10 text-primary'
                : 'border-warning/40 bg-warning/10 text-warning',
          )}
        >
          <Radar className={cn('size-3.5', !offline && 'animate-spin [animation-duration:3s]')} aria-hidden />
          {offline ? 'OFFLINE' : agent.stage === 'idle' ? 'STANDBY' : 'ENGAGED'}
        </span>
      }
    >
      <ol className="grid grid-cols-1 gap-3 sm:grid-cols-5" aria-label="Agent workflow stages">
        {STAGES.map((s, i) => {
          const done = current > i
          const active = current === i
          const isAwaiting = active && awaiting
          return (
            <li key={s.key} className="relative" aria-current={active ? 'step' : undefined}>
              {i < STAGES.length - 1 && (
                <span
                  className={cn(
                    'absolute top-6 left-[calc(50%+28px)] hidden h-px w-[calc(100%-56px+12px)] sm:block',
                    done ? 'bg-success/60' : active && !isAwaiting ? 'flow-line' : 'bg-border',
                  )}
                  aria-hidden
                />
              )}
              <div className="flex flex-row items-center gap-3 sm:flex-col sm:text-center">
                <span
                  className={cn(
                    'relative flex size-12 shrink-0 items-center justify-center rounded-xl border transition-all duration-500',
                    done && 'border-success/50 bg-success/10 text-success',
                    active && !isAwaiting && 'border-primary bg-primary/15 text-primary shadow-[0_0_28px_-4px_var(--color-primary)]',
                    isAwaiting && 'border-warning bg-warning/15 text-warning shadow-[0_0_28px_-4px_var(--color-warning)]',
                    !done && !active && 'border-border bg-background/50 text-muted-foreground',
                  )}
                >
                  {active && <span className="absolute inset-0 animate-ping rounded-xl border border-current opacity-30" />}
                  {done ? <Check className="size-5" aria-hidden /> : <s.icon className="size-5" aria-hidden />}
                </span>
                <div>
                  <p
                    className={cn(
                      'font-mono text-xs font-semibold tracking-[0.2em]',
                      active ? (isAwaiting ? 'text-warning' : 'text-primary') : done ? 'text-success' : 'text-muted-foreground',
                    )}
                  >
                    {s.label}
                  </p>
                  <p className="text-[11px] text-muted-foreground">{isAwaiting ? 'Awaiting approval' : s.desc}</p>
                </div>
              </div>
            </li>
          )
        })}
      </ol>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-background/40 px-4 py-3">
        <div className="min-w-0">
          <p className="font-mono text-[10px] tracking-[0.2em] text-muted-foreground">AGENT STATE</p>
          <p className="text-sm text-foreground" aria-live="polite">
            {statusText}
          </p>
        </div>
        {awaiting ? (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={actions.rejectPlan}
              className="inline-flex items-center gap-1.5 rounded-md border border-border bg-secondary px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground"
            >
              <X className="size-3.5" aria-hidden /> Reject
            </button>
            <button
              type="button"
              onClick={actions.approvePlan}
              className="inline-flex items-center gap-1.5 rounded-md border border-success/50 bg-success/15 px-3 py-1.5 text-xs font-medium text-success hover:bg-success/25"
            >
              <Check className="size-3.5" aria-hidden /> Approve Plan
            </button>
          </div>
        ) : (
          <div className="flex gap-4 font-mono text-[10px] text-muted-foreground">
            <span>AUTO · {settings.autoResponse ? 'ON' : 'OFF'}</span>
            <span>APPROVAL · {settings.manualApproval ? 'MANUAL' : 'AUTONOMOUS'}</span>
          </div>
        )}
      </div>
    </Panel>
  )
}
