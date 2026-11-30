'use client'

import type { Application } from '@splinetool/runtime'
import { AlertTriangle, RotateCcw } from 'lucide-react'
import dynamic from 'next/dynamic'
import {
  Component,
  type ReactNode,
  useCallback,
  useEffect,
  useState,
} from 'react'
import { cn } from '@/lib/utils'
import { useSplineControl } from './spline-control-provider'

const Spline = dynamic(() => import('@splinetool/react-spline'), {
  ssr: false,
})

const LOAD_TIMEOUT_MS = 45_000

function SceneLoader() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-5 bg-background/90 backdrop-blur-sm"
    >
      <div className="floor-grid pointer-events-none absolute inset-0 opacity-40" aria-hidden />
      <div className="relative size-16" aria-hidden>
        <span className="absolute inset-0 rounded-full border-2 border-primary/15" />
        <span className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-primary [animation-duration:1.1s]" />
        <span className="absolute inset-3 animate-spin rounded-full border-2 border-transparent border-b-primary/60 [animation-direction:reverse] [animation-duration:1.6s]" />
        <span className="absolute inset-[26px] animate-pulse rounded-full bg-primary shadow-[0_0_16px_var(--color-primary)]" />
      </div>

      <div className="relative text-center">
        <p className="font-mono text-[11px] tracking-[0.28em] text-primary">
          INITIALISING DIGITAL TWIN
        </p>
        <p className="mt-1.5 font-mono text-[10px] tracking-[0.18em] text-muted-foreground">
          Streaming 3D factory geometry…
        </p>
      </div>

      <div className="relative h-0.5 w-48 overflow-hidden rounded-full bg-muted" aria-hidden>
        <div className="h-full w-1/3 animate-[loader-bar_1.4s_ease-in-out_infinite] rounded-full bg-primary" />
      </div>
    </div>
  )
}

function SceneError({
  message,
  onRetry,
}: {
  message: string
  onRetry: () => void
}) {
  return (
    <div
      role="alert"
      className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 bg-background/95 p-6 text-center"
    >
      <AlertTriangle className="size-8 text-warning" aria-hidden />

      <div>
        <p className="font-mono text-[11px] tracking-[0.28em] text-warning">
          DIGITAL TWIN UNAVAILABLE
        </p>
        <p className="mt-1.5 max-w-sm text-xs text-muted-foreground">
          {message}
        </p>
      </div>

      <button
        type="button"
        onClick={onRetry}
        className="inline-flex items-center gap-2 rounded-md border border-primary/30 bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary hover:bg-primary/20"
      >
        <RotateCcw className="size-3.5" aria-hidden />
        Retry loading scene
      </button>
    </div>
  )
}

class SceneErrorBoundary extends Component<
  { children: ReactNode; onError: (message: string) => void },
  { failed: boolean }
> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error: Error) {
    console.error('[SENTINEL] Spline scene crashed', error)
    this.props.onError(error.message || 'The 3D runtime failed to start.')
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}

type LoadState = 'loading' | 'ready' | 'error'

export function SplineScene({
  scene,
  className,
}: {
  scene: string
  className?: string
}) {
  const { attach, detach } = useSplineControl()

  const [attempt, setAttempt] = useState(0)
  const [loadState, setLoadState] = useState<LoadState>('loading')
  const [error, setError] = useState('')

  useEffect(() => {
    if (loadState !== 'loading') return

    const timer = setTimeout(() => {
      setError(
        'The factory scene is taking too long to load. Check the network connection and retry.',
      )
      setLoadState('error')
    }, LOAD_TIMEOUT_MS)

    return () => clearTimeout(timer)
  }, [loadState, attempt])

  useEffect(() => {
    return () => detach()
  }, [detach, attempt])

  const handleLoad = useCallback(
    (app: Application) => {
      try {
        console.info('[SENTINEL] Spline onLoad fired')

        attach(app)
        setLoadState('ready')
        setError('')
      } catch (err) {
        console.error('[SENTINEL] Failed to link Spline scene', err)

        setError('Scene loaded, but linking it to the simulation failed.')
        setLoadState('error')
      }
    },
    [attach],
  )

  const retry = () => {
    detach()
    setError('')
    setLoadState('loading')
    setAttempt((a) => a + 1)
  }

  return (
    <div
      className={cn(
        'absolute inset-0 h-full w-full min-h-0 min-w-0 overflow-hidden',
        className,
      )}
    >
      {loadState === 'loading' && <SceneLoader />}

      {loadState === 'error' && (
        <SceneError message={error} onRetry={retry} />
      )}

      <SceneErrorBoundary
        key={attempt}
        onError={(message) => {
          setError(message)
          setLoadState('error')
        }}
      >
        <div className="absolute inset-0 h-full w-full min-h-0 min-w-0">
          <Spline
            scene={scene}
            onLoad={handleLoad}
            className={cn(
              '!absolute !inset-0 !h-full !w-full',
              loadState === 'ready' ? 'opacity-100' : 'opacity-0',
            )}
          />
        </div>
      </SceneErrorBoundary>
    </div>
  )
}