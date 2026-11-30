'use client'

import { Terminal } from 'lucide-react'
import type { LogLevel } from '@/lib/sentinel/types'
import { cn } from '@/lib/utils'
import { Panel } from './primitives'
import { useSimulation } from './simulation-provider'

const LEVEL_STYLE: Record<LogLevel, { dot: string; tag: string }> = {
  info: { dot: 'bg-primary', tag: 'text-primary border-primary/30 bg-primary/10' },
  warn: { dot: 'bg-warning', tag: 'text-warning border-warning/30 bg-warning/10' },
  critical: { dot: 'bg-danger', tag: 'text-danger border-danger/40 bg-danger/10' },
  success: { dot: 'bg-success', tag: 'text-success border-success/30 bg-success/10' },
  action: { dot: 'bg-primary', tag: 'text-background border-primary bg-primary' },
}

export function ActivityFeed({ className, maxHeight = 'max-h-[420px]' }: { className?: string; maxHeight?: string }) {
  const { state } = useSimulation()
  return (
    <Panel
      title="Live Activity Feed"
      eyebrow="Agent Reasoning Log"
      icon={Terminal}
      className={className}
      bodyClassName="p-0"
      actions={<span className="font-mono text-[10px] text-muted-foreground">{state.logs.length} EVENTS</span>}
    >
      <ol role="log" aria-live="polite" className={cn('flex flex-col overflow-y-auto px-5 py-3', maxHeight)}>
        {state.logs.map((log) => {
          const style = LEVEL_STYLE[log.level]
          return (
            <li
              key={log.id}
              className="grid grid-cols-[auto_auto_1fr] items-start gap-3 border-b border-border/60 py-2.5 last:border-0 animate-in fade-in slide-in-from-top-1 duration-300"
            >
              <time className="pt-0.5 font-mono text-[11px] text-muted-foreground tabular-nums">{log.time}</time>
              <span
                className={cn(
                  'mt-px w-[72px] rounded border px-1.5 py-0.5 text-center font-mono text-[9px] font-semibold tracking-[0.14em]',
                  style.tag,
                )}
              >
                {log.tag}
              </span>
              <p className="text-xs leading-relaxed text-foreground/90">{log.message}</p>
            </li>
          )
        })}
      </ol>
    </Panel>
  )
}
