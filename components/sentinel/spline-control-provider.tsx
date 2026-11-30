'use client'

import type { Application } from '@splinetool/runtime'
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { SplineFactoryController, type SceneReport } from '@/lib/sentinel/spline-controller'
import {
  type AssetId,
  type AssetVisualState,
  deriveVisualStates,
  parseVisualStates,
  serializeVisualStates,
} from '@/lib/sentinel/spline-map'
import { useSimulation } from './simulation-provider'

interface SplineControlValue {
  visualStates: Record<AssetId, AssetVisualState>
  report: SceneReport | null
  attach: (app: Application) => void
  detach: () => void
}

const SplineControlContext = createContext<SplineControlValue | null>(null)

export function SplineControlProvider({ children }: { children: React.ReactNode }) {
  const { state } = useSimulation()
  const controllerRef = useRef<SplineFactoryController | null>(null)
  const [controllerVersion, setControllerVersion] = useState(0)
  const [report, setReport] = useState<SceneReport | null>(null)

  // Sensor values change every tick; only re-apply when a 3D visual state actually changes.
  const stateKey = serializeVisualStates(deriveVisualStates(state))
  const visualStates = useMemo(() => parseVisualStates(stateKey), [stateKey])

  useEffect(() => {
    controllerRef.current?.apply(visualStates)
  }, [visualStates, controllerVersion])

  const attach = useCallback((app: Application) => {
    controllerRef.current?.dispose()
    const controller = new SplineFactoryController(app, setReport)
    controllerRef.current = controller
    setReport(controller.report)
    setControllerVersion((v) => v + 1)
  }, [])

  const detach = useCallback(() => {
    controllerRef.current?.dispose()
    controllerRef.current = null
    setReport(null)
  }, [])

  useEffect(() => () => controllerRef.current?.dispose(), [])

  const value = useMemo(() => ({ visualStates, report, attach, detach }), [visualStates, report, attach, detach])
  return <SplineControlContext.Provider value={value}>{children}</SplineControlContext.Provider>
}

export function useSplineControl() {
  const ctx = useContext(SplineControlContext)
  if (!ctx) throw new Error('useSplineControl must be used within SplineControlProvider')
  return ctx
}
