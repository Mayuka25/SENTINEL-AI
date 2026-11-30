'use client'

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  type ReactNode,
} from 'react'

import {
  createInitialState,
  simulationReducer,
} from '@/lib/sentinel/engine'

import type {
  FaultType,
  MachineId,
  SimulationState,
} from '@/lib/sentinel/types'

function createActions(
  dispatch: React.Dispatch<Parameters<typeof simulationReducer>[1]>,
) {
  const now = () => Date.now()

  return {
    injectFault: (id: MachineId, fault: FaultType) =>
      dispatch({
        type: 'INJECT_FAULT',
        id,
        fault,
        now: now(),
      }),

    isolate: (id: MachineId) =>
      dispatch({
        type: 'ISOLATE',
        id,
        now: now(),
      }),

    restore: (id: MachineId) =>
      dispatch({
        type: 'RESTORE',
        id,
        now: now(),
      }),

    emergencyStop: () =>
      dispatch({
        type: 'EMERGENCY_STOP',
        now: now(),
      }),

    releaseEmergency: () =>
      dispatch({
        type: 'RELEASE_EMERGENCY',
        now: now(),
      }),

    toggleAgent: () =>
      dispatch({
        type: 'TOGGLE_AGENT',
        now: now(),
      }),

    setAutoResponse: (value: boolean) =>
      dispatch({
        type: 'SET_AUTO_RESPONSE',
        value,
        now: now(),
      }),

    setManualApproval: (value: boolean) =>
      dispatch({
        type: 'SET_MANUAL_APPROVAL',
        value,
        now: now(),
      }),

    approvePlan: () =>
      dispatch({
        type: 'APPROVE_PLAN',
        now: now(),
      }),

    rejectPlan: () =>
      dispatch({
        type: 'REJECT_PLAN',
        now: now(),
      }),

    setTickMs: (ms: number) =>
      dispatch({
        type: 'SET_TICK',
        ms,
      }),

    reset: () =>
      dispatch({
        type: 'RESET',
        now: now(),
      }),
  }
}

type Actions = ReturnType<typeof createActions>

interface SimulationContextValue {
  state: SimulationState
  actions: Actions
}

const SimulationContext =
  createContext<SimulationContextValue | null>(null)

export function SimulationProvider({
  children,
}: {
  children: ReactNode
}) {
  const [state, dispatch] = useReducer(
    simulationReducer,
    undefined,
    () => createInitialState(Date.now()),
  )

  const actions = useMemo(
    () => createActions(dispatch),
    [],
  )

  useEffect(() => {
    const id = setInterval(() => {
      dispatch({
        type: 'TICK',
        now: Date.now(),
      })
    }, state.settings.tickMs)

    return () => clearInterval(id)
  }, [state.settings.tickMs])

  const value = useMemo(
    () => ({
      state,
      actions,
    }),
    [state, actions],
  )

  return (
    <SimulationContext.Provider value={value}>
      {children}
    </SimulationContext.Provider>
  )
}

export function useSimulation() {
  const context = useContext(SimulationContext)

  if (!context) {
    throw new Error(
      'useSimulation must be used within SimulationProvider',
    )
  }

  return context
}