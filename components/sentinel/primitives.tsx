import type { LucideIcon } from 'lucide-react'
import { ArrowLeftRight, Cog, Droplets, Wind } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import type { MachineKind, MachineStatus } from '@/lib/sentinel/types'

export const MACHINE_ICONS: Record<MachineKind, LucideIcon> = {
  motor: Cog,
  pump: Droplets,
  compressor: Wind,
  conveyor: ArrowLeftRight,
}

export const STATUS_META: Record<
  MachineStatus,
  { label: string; text: string; bg: string; border: string; dot: string; glow: string }
> = {
  running: {
    label: 'Running',
    text: 'text-success',
    bg: 'bg-success/10',
    border: 'border-success/30',
    dot: 'bg-success',
    glow: '',
  },
  warning: {
    label: 'Warning',
    text: 'text-warning',
    bg: 'bg-warning/10',
    border: 'border-warning/40',
    dot: 'bg-warning',
    glow: 'shadow-[0_0_28px_-8px_var(--color-warning)]',
  },
  critical: {
    label: 'Critical',
    text: 'text-danger',
    bg: 'bg-danger/10',
    border: 'border-danger/50',
    dot: 'bg-danger',
    glow: 'shadow-[0_0_36px_-6px_var(--color-danger)]',
  },
  isolated: {
    label: 'Isolated',
    text: 'text-muted-foreground',
    bg: 'bg-muted/70',
    border: 'border-border',
    dot: 'bg-muted-foreground',
    glow: '',
  },
}

export function Panel({
  title,
  eyebrow,
  icon: Icon,
  actions,
  children,
  className,
  bodyClassName,
}: {
  title: string
  eyebrow?: string
  icon?: LucideIcon
  actions?: ReactNode
  children: ReactNode
  className?: string
  bodyClassName?: string
}) {
  return (
    <section className={cn('glass hud-corners flex flex-col rounded-xl', className)} aria-label={title}>
      <header className="flex items-center justify-between gap-3 border-b border-border px-5 py-3.5">
        <div className="flex min-w-0 items-center gap-3">
          {Icon && (
            <span className="flex size-8 shrink-0 items-center justify-center rounded-md border border-primary/20 bg-primary/10">
              <Icon className="size-4 text-primary" aria-hidden />
            </span>
          )}
          <div className="min-w-0">
            {eyebrow && (
              <p className="font-mono text-[10px] tracking-[0.22em] text-muted-foreground uppercase">{eyebrow}</p>
            )}
            <h2 className="truncate text-sm font-semibold tracking-wide text-foreground">{title}</h2>
          </div>
        </div>
        {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
      </header>
      <div className={cn('flex-1 p-5', bodyClassName)}>{children}</div>
    </section>
  )
}

export function StatusBadge({ status, className }: { status: MachineStatus; className?: string }) {
  const meta = STATUS_META[status]
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-medium tracking-[0.14em] uppercase',
        meta.text,
        meta.bg,
        meta.border,
        className,
      )}
    >
      <span className={cn('size-1.5 rounded-full', meta.dot, status !== 'isolated' && 'animate-pulse')} aria-hidden />
      {meta.label}
    </span>
  )
}

export function Toggle({
  checked,
  onChange,
  label,
  description,
  disabled,
}: {
  checked: boolean
  onChange: (value: boolean) => void
  label: string
  description?: string
  disabled?: boolean
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="min-w-0">
        <p className="text-sm font-medium text-foreground">{label}</p>
        {description && <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{description}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative h-6 w-11 shrink-0 rounded-full border transition-colors disabled:cursor-not-allowed disabled:opacity-40',
          checked ? 'border-primary/50 bg-primary/25' : 'border-border bg-muted',
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 left-0.5 size-4.5 rounded-full transition-transform',
            checked ? 'translate-x-5 bg-primary shadow-[0_0_10px_var(--color-primary)]' : 'bg-muted-foreground',
          )}
        />
      </button>
    </div>
  )
}
