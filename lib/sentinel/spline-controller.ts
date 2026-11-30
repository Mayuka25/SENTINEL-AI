import type { Application, SPEObject } from '@splinetool/runtime'
import {
  ASSET_IDS,
  ASSET_MAP,
  allMappedNames,
  type AssetId,
  type AssetVisualState,
} from './spline-map'

const COLORS = {
  fault: '#ef4444',
  isolated: '#475569',
  isolatedIndicator: '#f59e0b',
  recoveryIndicator: '#22d3ee',
} as const

const BLINK_MS = 450

interface MaterialLayerAccess {
  type?: string
  color?: string
}

interface MaterialAccess {
  layers?: MaterialLayerAccess[]
}

interface Snapshot {
  color?: string
  visible: boolean
}

export interface SceneReport {
  totalObjects: number
  resolved: number
  missing: { asset: AssetId; name: string }[]
  colorLocked: string[]
  motionLock: 'pending' | 'active' | 'unavailable'
}

export class SplineFactoryController {
  report: SceneReport

  private objects = new Map<string, SPEObject>()
  private originals = new Map<string, Snapshot>()
  private idToName = new Map<string, string>()

  private applied: Partial<Record<AssetId, AssetVisualState>> = {}

  private blinkTimer: ReturnType<typeof setInterval> | null = null
  private blinkOn = true

  private disposed = false
  private warnedColor = new Set<string>()

  constructor(
    private app: Application,
    private onReport: (report: SceneReport) => void,
  ) {
    this.report = this.inspect()
    this.installMotionGate()
  }

  private getMaterial(obj: SPEObject): MaterialAccess | undefined {
    return (obj as unknown as { material?: MaterialAccess }).material
  }

  private getColorLayer(obj: SPEObject): MaterialLayerAccess | undefined {
    const material = this.getMaterial(obj)

    return material?.layers?.find(
      (layer) => layer.type === 'color',
    )
  }

  private readColor(obj: SPEObject): string | undefined {
    try {
      const layer = this.getColorLayer(obj)

      if (layer && typeof layer.color === 'string') {
        return layer.color
      }

      if (typeof obj.color === 'string') {
        return obj.color
      }
    } catch {
      return undefined
    }

    return undefined
  }

  private inspect(): SceneReport {
    let all: SPEObject[] = []

    try {
      all = this.app.getAllObjects()
    } catch (error) {
      console.warn('[SENTINEL] getAllObjects failed', error)
    }

    const byName = new Map<string, SPEObject>()

    for (const obj of all) {
      if (!byName.has(obj.name)) {
        byName.set(obj.name, obj)
      }

      this.idToName.set(obj.uuid, obj.name)
    }

    const missing: SceneReport['missing'] = []
    const colorLocked: string[] = []

    for (const asset of ASSET_IDS) {
      for (const name of allMappedNames(asset)) {
        if (this.objects.has(name)) continue

        const obj = byName.get(name) ?? this.app.findObjectByName(name)

        if (!obj) {
          missing.push({ asset, name })
          continue
        }

        this.objects.set(name, obj)

        const color = this.readColor(obj)

        if (!color && this.isRecolorTarget(name)) {
          colorLocked.push(name)
        }

        this.originals.set(name, {
          color,
          visible: obj.visible,
        })
      }
    }

    if (missing.length > 0) {
      console.warn(
        '[SENTINEL] Spline objects not found:',
        missing.map((m) => m.asset + ': "' + m.name + '"'),
      )
    }

    if (colorLocked.length > 0) {
      console.warn(
        '[SENTINEL] Original colour unreadable:',
        colorLocked,
      )
    }

    console.info(
      '[SENTINEL] Spline scene linked: ' +
        all.length +
        ' objects, ' +
        this.objects.size +
        ' mapped, ' +
        missing.length +
        ' missing.',
    )

    return {
      totalObjects: all.length,
      resolved: this.objects.size,
      missing,
      colorLocked,
      motionLock: 'unavailable',
    }
  }

  private isRecolorTarget(name: string): boolean {
    return ASSET_IDS.some(
      (asset) =>
        ASSET_MAP[asset].highlight.includes(name) ||
        ASSET_MAP[asset].indicators.includes(name),
    )
  }

  private setReport(patch: Partial<SceneReport>) {
    this.report = {
      ...this.report,
      ...patch,
    }

    this.onReport(this.report)
  }

  // Global Spline animation interception is intentionally disabled.
  // This keeps Spline's native animation system untouched.
  private installMotionGate() {
    if (this.disposed) return

    this.setReport({
      motionLock: 'unavailable',
    })

    console.info(
      '[SENTINEL] Motion interception disabled. Native Spline animations preserved.',
    )
  }

  apply(states: Record<AssetId, AssetVisualState>) {
    if (this.disposed) return

    let changed = false

    for (const asset of ASSET_IDS) {
      const next = states[asset]

      if (this.applied[asset] === next) {
        continue
      }

      this.applied[asset] = next

      this.applyAsset(asset, next)

      changed = true
    }

    if (!changed) return

    this.syncBlink()
  }

  private applyAsset(
    asset: AssetId,
    state: AssetVisualState,
  ) {
    const map = ASSET_MAP[asset]

    for (const name of [...map.highlight, ...map.indicators]) {
      this.restoreObject(name)
    }

    switch (state) {
      case 'fault':
        for (const name of map.highlight) {
          this.setColor(name, COLORS.fault)
        }

        for (const name of map.indicators) {
          this.setColor(name, COLORS.fault)
          this.setVisible(name, true)
        }
        break

      case 'isolated':
        for (const name of map.highlight) {
          this.setColor(name, COLORS.isolated)
        }

        for (const name of map.indicators) {
          this.setColor(name, COLORS.isolatedIndicator)
          this.setVisible(name, true)
        }
        break

      case 'recovery':
        for (const name of map.highlight) {
          this.setColor(name, COLORS.recoveryIndicator)
        }

        for (const name of map.indicators) {
          this.setColor(name, COLORS.recoveryIndicator)
          this.setVisible(name, true)
        }
        break

      case 'emergency':
        for (const name of map.highlight) {
          this.setColor(name, COLORS.fault)
        }

        for (const name of map.indicators) {
          this.setColor(name, COLORS.fault)
          this.setVisible(name, true)
        }
        break

      case 'normal':
        break
    }
  }

  private setColor(name: string, color: string) {
    const obj = this.objects.get(name)

    if (!obj) return

    try {
      const layer = this.getColorLayer(obj)

      if (layer) {
        layer.color = color
      } else {
        obj.color = color
      }
    } catch (error) {
      if (!this.warnedColor.has(name)) {
        this.warnedColor.add(name)

        console.warn(
          '[SENTINEL] Could not change colour of "' + name + '"',
          error,
        )
      }
    }
  }

  private setVisible(name: string, visible: boolean) {
    const obj = this.objects.get(name)

    if (!obj) return

    try {
      obj.visible = visible
    } catch {
      // Object may have been disposed.
    }
  }

  private restoreObject(name: string) {
    const obj = this.objects.get(name)
    const original = this.originals.get(name)

    if (!obj || !original) return

    try {
      if (original.color) {
        const layer = this.getColorLayer(obj)

        if (layer) {
          layer.color = original.color
        } else {
          obj.color = original.color
        }
      }

      obj.visible = original.visible
    } catch {
      // Object may have been disposed.
    }
  }

  private blinkingIndicators(): string[] {
    return ASSET_IDS
      .filter(
        (asset) =>
          this.applied[asset] === 'fault' ||
          this.applied[asset] === 'emergency',
      )
      .flatMap((asset) => ASSET_MAP[asset].indicators)
  }

  private syncBlink() {
    const names = this.blinkingIndicators()

    if (names.length === 0) {
      if (this.blinkTimer) {
        clearInterval(this.blinkTimer)
      }

      this.blinkTimer = null
      this.blinkOn = true

      return
    }

    if (this.blinkTimer) return

    this.blinkOn = true

    this.blinkTimer = setInterval(() => {
      this.blinkOn = !this.blinkOn

      for (const name of this.blinkingIndicators()) {
        this.setVisible(name, this.blinkOn)
      }
    }, BLINK_MS)
  }

  dispose() {
    if (this.disposed) return

    this.disposed = true

    if (this.blinkTimer) {
      clearInterval(this.blinkTimer)
      this.blinkTimer = null
    }

    for (const name of this.originals.keys()) {
      this.restoreObject(name)
    }
  }
}