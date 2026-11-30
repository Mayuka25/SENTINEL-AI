'use client'

import { useState } from 'react'
import dynamic from 'next/dynamic'
import {
  Box,
  Video,
  RotateCcw,
  RotateCw,
} from 'lucide-react'

import {
  SPLINE_SCENE_URL,
} from '@/lib/sentinel/config'

import { cn } from '@/lib/utils'
import { Panel } from './primitives'

const SplineScene = dynamic(
  () => import('@splinetool/react-spline'),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-[#071521]">
        <div className="text-center">
          <div className="mx-auto mb-4 size-10 animate-spin rounded-full border-2 border-cyan-400 border-t-transparent" />
          <p className="font-mono text-xs tracking-widest text-cyan-300">
            LOADING 3D FACTORY...
          </p>
          <p className="mt-2 text-[10px] text-slate-500">
            Connecting SENTINEL digital twin
          </p>
        </div>
      </div>
    ),
  },
)

const STATUS_COLORS: Record<string, string> = {
  normal: '#22c55e',
  warning: '#f59e0b',
  critical: '#ef4444',
  isolated: '#64748b',
}

export function FactoryViewport({
  tall,
}: {
  onSelectMachine: (id: any) => void
  tall?: boolean
}) {
  const [resetKey, setResetKey] = useState(0)

  return (
    <Panel
      title="Factory Simulation"
      eyebrow="Autonomous Industrial Digital Twin · Live"
      icon={Box}
      bodyClassName="p-0"
      actions={
        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-2 font-mono text-[10px] text-muted-foreground sm:inline-flex">
            <Video className="size-3.5" />
            CAM-01 · LIVE
          </span>

          <button
            type="button"
            title="Factory rotation is controlled by Spline"
            className="rounded-md border border-border p-2 text-muted-foreground"
          >
            <RotateCw className="size-4" />
          </button>

          <button
            type="button"
            title="Reload factory scene"
            onClick={() => setResetKey((value) => value + 1)}
            className="rounded-md border border-border p-2 text-muted-foreground hover:text-white"
          >
            <RotateCcw className="size-4" />
          </button>
        </div>
      }
    >
      <div
        className={cn(
          'relative overflow-hidden rounded-b-xl bg-[#071521]',
          tall ? 'h-[650px] xl:h-[720px]' : 'h-[560px]',
        )}
      >
        {/* SPLINE 3D FACTORY */}

        <div className="absolute inset-0">
          <SplineScene
            key={resetKey}
            scene={SPLINE_SCENE_URL}
          />
        </div>

        {/* BOTTOM LEFT STATUS LEGEND */}

        <div className="pointer-events-none absolute bottom-4 left-4 z-10 flex flex-wrap gap-3 rounded-lg border border-white/10 bg-slate-950/90 px-3 py-2 text-[10px] text-slate-300 backdrop-blur">
          {Object.entries(STATUS_COLORS).map(([status, color]) => (
            <span
              key={status}
              className="flex items-center gap-1.5"
            >
              <span
                className="size-2 rounded-full"
                style={{ backgroundColor: color }}
              />
              {status.toUpperCase()}
            </span>
          ))}
        </div>

        {/* CAMERA INSTRUCTIONS */}

        <div className="pointer-events-none absolute bottom-4 right-4 z-10 rounded-lg border border-white/10 bg-slate-950/90 px-3 py-2 font-mono text-[9px] text-slate-400">
          DRAG · ROTATE | SCROLL · ZOOM
        </div>
      </div>
    </Panel>
  )
}