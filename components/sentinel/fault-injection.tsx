'use client'

import { FlaskConical, Flame, RotateCcw } from 'lucide-react'
import { useState } from 'react'

import { MACHINE_IDS } from '@/lib/sentinel/config'

import type {
  FaultType,
  MachineId,
} from '@/lib/sentinel/types'

import { cn } from '@/lib/utils'
import { Panel, STATUS_META } from './primitives'
import { useSimulation } from './simulation-provider'

const FAULT_OPTIONS: {
  id: FaultType
  label: string
  description: string
}[] = [
  {
    id: 'overheat',
    label: 'Thermal Overload',
    description: 'Abnormal temperature rise',
  },
  {
    id: 'imbalance',
    label: 'Mechanical Imbalance',
    description: 'Excessive mechanical vibration',
  },
  {
    id: 'gas_leak',
    label: 'Gas Leakage',
    description: 'Increasing gas concentration',
  },
  {
    id: 'electrical_overload',
    label: 'Electrical Overload',
    description: 'Excessive electrical current',
  },
]

export function FaultInjection() {
  const { state, actions } = useSimulation()

  const [target, setTarget] = useState<MachineId>('M-03')

  const [selectedFault, setSelectedFault] =
    useState<FaultType>('overheat')

  const machine = state.machines[target]

  const activeFaults = MACHINE_IDS.filter(
    (id) => state.machines[id].fault,
  )

  const blocked = machine.isolated || state.emergency

  const selectedOption = FAULT_OPTIONS.find(
    (fault) => fault.id === selectedFault,
  )!

  return (
    <Panel
      title="Fault Injection"
      eyebrow="Simulation Lab"
      icon={FlaskConical}
    >
      <div className="flex flex-col gap-4">

        {/* MACHINE SELECTION */}

        <fieldset>
          <legend className="mb-2 font-mono text-[10px] tracking-[0.2em] text-muted-foreground">
            TARGET ASSET
          </legend>

          <div className="grid grid-cols-2 gap-2">
            {MACHINE_IDS.map((id) => {
              const m = state.machines[id]

              const selected = id === target

              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTarget(id)}
                  aria-pressed={selected}
                  className={cn(
                    'flex items-center justify-between gap-2 rounded-md border px-3 py-2 text-left transition-colors',

                    selected
                      ? 'border-primary/60 bg-primary/10'
                      : 'border-border bg-background/40 hover:border-primary/30',
                  )}
                >
                  <span>
                    <span className="block font-mono text-[11px] text-primary">
                      {id}
                    </span>

                    <span className="block text-[11px] text-muted-foreground">
                      {m.name}
                    </span>
                  </span>

                  <span
                    className={cn(
                      'size-2 rounded-full',
                      STATUS_META[m.status].dot,
                    )}
                    aria-hidden
                  />
                </button>
              )
            })}
          </div>
        </fieldset>

        {/* FAULT SELECTION */}

        <fieldset>
          <legend className="mb-2 font-mono text-[10px] tracking-[0.2em] text-muted-foreground">
            FAULT SCENARIO
          </legend>

          <div className="flex flex-col gap-2">
            {FAULT_OPTIONS.map((fault) => {
              const selected = selectedFault === fault.id

              return (
                <button
                  key={fault.id}
                  type="button"
                  onClick={() => setSelectedFault(fault.id)}
                  aria-pressed={selected}
                  className={cn(
                    'flex items-center gap-3 rounded-md border p-3 text-left transition-all',

                    selected
                      ? 'border-warning/60 bg-warning/10'
                      : 'border-border bg-background/40 hover:border-primary/30',
                  )}
                >
                  <span
                    className={cn(
                      'flex size-8 shrink-0 items-center justify-center rounded-md',

                      selected
                        ? 'bg-warning/20 text-warning'
                        : 'bg-secondary text-muted-foreground',
                    )}
                  >
                    <Flame className="size-4" />
                  </span>

                  <span className="min-w-0 flex-1">
                    <span
                      className={cn(
                        'block text-xs font-semibold',

                        selected
                          ? 'text-warning'
                          : 'text-foreground',
                      )}
                    >
                      {fault.label}
                    </span>

                    <span className="block text-[10px] text-muted-foreground">
                      {fault.description}
                    </span>
                  </span>

                  <span
                    className={cn(
                      'size-3 shrink-0 rounded-full border',

                      selected
                        ? 'border-warning bg-warning'
                        : 'border-muted-foreground/40',
                    )}
                  />
                </button>
              )
            })}
          </div>
        </fieldset>

        {/* INJECT BUTTON */}

        <button
          type="button"
          onClick={() =>
            actions.injectFault(target, selectedFault)
          }
          disabled={blocked || !!machine.fault}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-warning/50 bg-gradient-to-r from-warning/20 to-danger/20 px-4 py-3 text-sm font-semibold text-warning transition-all hover:from-warning/30 hover:to-danger/30 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Flame className="size-4" />

          {machine.fault
            ? `Fault Active · ${target}`
            : `Inject ${selectedOption.label}`}
        </button>

        {blocked && (
          <p className="text-xs text-muted-foreground">
            {state.emergency
              ? 'Emergency stop active. Release it before restoring individual machines.'
              : `${target} is isolated. Restore it from its detail view before injecting a new fault.`}
          </p>
        )}

        {/* ACTIVE FAULTS */}

        <div className="flex flex-col gap-2 border-t border-border pt-4">
          <p className="font-mono text-[10px] tracking-[0.16em] text-muted-foreground">
            ACTIVE FAULTS ·{' '}
            {activeFaults.length
              ? activeFaults.join(', ')
              : 'NONE'}
          </p>

          <button
            type="button"
            onClick={actions.reset}
            className="inline-flex items-center justify-center gap-1.5 rounded-md border border-border bg-secondary px-3 py-2 text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            <RotateCcw className="size-3.5" />
            Reset Simulation
          </button>
        </div>
      </div>
    </Panel>
  )
}