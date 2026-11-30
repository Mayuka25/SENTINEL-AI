import type { MachineId, MachineSpec, SensorKey } from './types'

/**
 * SENTINEL AI – Industrial Factory Configuration
 */

export const SPLINE_SCENE_URL =
  'https://prod.spline.design/QWciQLFrYivDfjlj/scene.splinecode'

export const FACILITY_NAME = 'SENTINEL FACTORY 01'

export const HISTORY_LENGTH = 30

export const DEFAULT_TICK_MS = 1500

export const MACHINE_IDS: MachineId[] = [
  'M-01',
  'M-02',
  'M-03',
  'M-04',
]

export const MACHINE_SPECS: Record<MachineId, MachineSpec> = {
  'M-01': {
    id: 'M-01',
    name: 'Motor Station',
    kind: 'motor',
    zone: 'Hall A · Bay 2',
    model: 'ABB M3BP 315 SMC',
    ratedPower: '110 kW',
    ratedCurrent: 60,
    baseline: {
      temperature: 64,
      vibration: 2.1,
      current: 38,
      gas: 12,
    },
  },

  'M-02': {
    id: 'M-02',
    name: 'Pump Station',
    kind: 'pump',
    zone: 'Hall A · Bay 4',
    model: 'Grundfos CR 64-3',
    ratedPower: '37 kW',
    ratedCurrent: 40,
    baseline: {
      temperature: 52,
      vibration: 1.6,
      current: 24,
      gas: 8,
    },
  },

  'M-03': {
    id: 'M-03',
    name: 'Compressor Station',
    kind: 'compressor',
    zone: 'Hall B · Bay 1',
    model: 'Atlas Copco GA 75',
    ratedPower: '75 kW',
    ratedCurrent: 80,
    baseline: {
      temperature: 71,
      vibration: 3.2,
      current: 52,
      gas: 18,
    },
  },

  'M-04': {
    id: 'M-04',
    name: 'Conveyor System',
    kind: 'conveyor',
    zone: 'Hall B · Line 3',
    model: 'Siemens SIMOGEAR',
    ratedPower: '15 kW',
    ratedCurrent: 28,
    baseline: {
      temperature: 44,
      vibration: 1.2,
      current: 16,
      gas: 6,
    },
  },
}

/**
 * Sensor warning and critical thresholds.
 * Current thresholds are general alert thresholds;
 * machine-specific rated-current checks will also be used.
 */

export const THRESHOLDS: Record<
  SensorKey,
  { warning: number; critical: number }
> = {
  temperature: {
    warning: 85,
    critical: 100,
  },

  vibration: {
    warning: 4.5,
    critical: 7.1,
  },

  current: {
    warning: 60,
    critical: 80,
  },

  gas: {
    warning: 35,
    critical: 50,
  },
}

export const SENSOR_META: Record<
  SensorKey,
  { label: string; unit: string }
> = {
  temperature: {
    label: 'Temperature',
    unit: '°C',
  },

  vibration: {
    label: 'Vibration',
    unit: 'mm/s',
  },

  current: {
    label: 'Current',
    unit: 'A',
  },

  gas: {
    label: 'Gas Level',
    unit: 'ppm',
  },
}

export const MACHINE_COLORS: Record<MachineId, string> = {
  'M-01': '#22D3EE',
  'M-02': '#34D399',
  'M-03': '#A78BFA',
  'M-04': '#E2E8F0',
}