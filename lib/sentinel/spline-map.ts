import { MACHINE_IDS } from './config'
import type { MachineId, SimulationState } from './types'

export type AssetId = MachineId | 'ROBOT-A' | 'ROBOT-B'
export const ASSET_IDS: AssetId[] = [...MACHINE_IDS, 'ROBOT-A', 'ROBOT-B']

export type AssetVisualState = 'normal' | 'fault' | 'isolated' | 'recovery' | 'emergency'

export interface AssetMapping {
  label: string
  /** Root groups for the asset. Used to verify presence; never mutated. */
  main: string[]
  /** Related objects requested for the asset. Verified and reported; never mutated. */
  related: string[]
  /** Mesh objects recoloured to highlight the asset's state. */
  highlight: string[]
  /** LEDs, beacons and warning panels that act as the asset's status indicator. */
  indicators: string[]
  /** Objects the scene's embedded animation script moves every frame. */
  motion: string[]
  note?: string
}

const range = (prefix: string, count: number) => Array.from({ length: count }, (_, i) => `${prefix}${i}`)

const robot = (tag: 'A' | 'B', beacon: string): AssetMapping => ({
  label: `Robot ${tag}`,
  main: [`Robot ${tag}`],
  related: [`Robot ${tag} Turret`, `Robot ${tag} Plinth`],
  highlight: [`Robot ${tag} Turret Band`, `Robot ${tag} Plinth Ring`],
  indicators: [beacon],
  motion: [
    ...['Yaw', 'Shoulder', 'Elbow', 'Wrist', 'Finger L', 'Finger R'].map((p) => `Robot ${tag} ${p}`),
    `Carried Box ${tag}`,
    ...range(`Pallet Box ${tag}`, 8),
  ],
})

/**
 * Object names verified against the scene file (F29w1R-1fir3kW7s). Names the operator
 * requested that are not in the scene stay listed in `related` so they are reported as missing.
 */
export const ASSET_MAP: Record<AssetId, AssetMapping> = {
  'M-01': {
    label: 'Motor Station',
    main: ['Motor Station'],
    related: ['Motor Rotor', 'Motor Body', 'Motor Sensor LED', 'Motor Bearing Housing'],
    highlight: ['Motor Body'],
    indicators: ['Motor Sensor LED'],
    motion: ['Motor Rotor'],
  },
  'M-02': {
    label: 'Pump Station',
    main: ['Pump Station'],
    related: ['Pump Flow Rings', 'Pump VFD Warning', 'Pump Motor Body', 'Pump Volute'],
    highlight: ['Pump Motor Body', 'Pump Volute'],
    indicators: ['Pump VFD Warning'],
    motion: [
      'Pump Coupling',
      'Pump Wheel 1',
      'Pump Wheel 2',
      'Pump Gauge Needle',
      'Pump Tank Level Fill',
      ...range('Pump Flow Ring ', 5),
    ],
  },
  'M-03': {
    label: 'Compressor Station',
    main: ['Compressor Station'],
    related: ['Comp Motor Body', 'Comp Gauge Needle', 'Comp Beacon Lamp', 'Comp Aftercooler'],
    highlight: ['Comp Motor Body', 'Comp Aftercooler'],
    indicators: ['Comp Beacon Lamp', 'Comp Beacon Halo', 'Comp Panel Warning'],
    motion: ['Comp Flywheel', 'Comp Motor Pulley', 'Comp Gauge Needle', 'Comp Beacon Halo'],
  },
  'M-04': {
    label: 'Conveyor System',
    main: ['Conveyor Line', 'Path Slats'],
    related: ['Conv Drum 0', 'Conv Drum 1', 'Path Frame', 'Path Rails'],
    highlight: ['Conv Beam B', 'Conv Beam F', 'Path Rails'],
    indicators: [],
    motion: [
      'Conv Drum 0',
      'Conv Drum 1',
      ...range('Conv Slat ', 20),
      ...range('Belt Box ', 4),
      ...range('Path Box ', 9),
      ...range('Path Pulse ', 14),
    ],
    note: 'No dedicated warning beacon in scene; state shown via frame highlight.',
  },
  'ROBOT-A': robot('A', 'Cell Beacon 0'),
  'ROBOT-B': robot('B', 'Cell Beacon 1'),
}

export function allMappedNames(asset: AssetId) {
  const m = ASSET_MAP[asset]
  return [...new Set([...m.main, ...m.related, ...m.highlight, ...m.indicators, ...m.motion])]
}

export function deriveVisualStates(state: SimulationState): Record<AssetId, AssetVisualState> {
  const out = {} as Record<AssetId, AssetVisualState>
  for (const id of MACHINE_IDS) {
    const m = state.machines[id]
    if (state.emergency) out[id] = 'emergency'
    else if (m.isolated) {
      const incident = m.incidentId ? state.incidents.find((i) => i.id === m.incidentId) : undefined
      out[id] = incident?.verification === 'Verified' ? 'recovery' : 'isolated'
    } else if (m.fault || m.status === 'critical') out[id] = 'fault'
    else out[id] = 'normal'
  }
  out['ROBOT-A'] = state.emergency ? 'emergency' : 'normal'
  out['ROBOT-B'] = state.emergency ? 'emergency' : 'normal'
  return out
}

export const serializeVisualStates = (s: Record<AssetId, AssetVisualState>) => ASSET_IDS.map((id) => s[id]).join('|')

export function parseVisualStates(key: string): Record<AssetId, AssetVisualState> {
  const parts = key.split('|') as AssetVisualState[]
  return Object.fromEntries(ASSET_IDS.map((id, i) => [id, parts[i] ?? 'normal'])) as Record<AssetId, AssetVisualState>
}
