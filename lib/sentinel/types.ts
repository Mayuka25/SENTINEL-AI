export type MachineId = 'M-01' | 'M-02' | 'M-03' | 'M-04'

export type MachineKind =
  | 'motor'
  | 'pump'
  | 'compressor'
  | 'conveyor'

export type MachineStatus =
  | 'running'
  | 'warning'
  | 'critical'
  | 'isolated'

export type SensorKey =
  | 'temperature'
  | 'vibration'
  | 'current'
  | 'gas'

export type ChartSensorKey = SensorKey

export type FaultType =
  | 'overheat'
  | 'imbalance'
  | 'gas_leak'
  | 'electrical_overload'

export interface Readings {
  temperature: number
  vibration: number
  current: number
  gas: number
}

export interface MachineSpec {
  id: MachineId
  name: string
  kind: MachineKind
  zone: string
  model: string
  ratedPower: string
  ratedCurrent: number
  baseline: Readings
}

export interface Machine extends MachineSpec {
  readings: Readings
  status: MachineStatus
  fault: FaultType | null
  isolated: boolean
  incidentId: string | null
  agentHold: boolean
}

export type HistoryPoint = {
  time: string
} & Record<MachineId, number>

export type AgentStage =
  | 'idle'
  | 'trigger'
  | 'plan'
  | 'awaiting'
  | 'act'
  | 'check'
  | 'report'

export interface AgentState {
  stage: AgentStage
  target: MachineId | null
  incidentId: string | null
  stageTicks: number
}

export type Verification =
  | 'Pending'
  | 'Awaiting Approval'
  | 'Verifying'
  | 'Verified'
  | 'Rejected'
  | 'Unresolved'

export interface Incident {
  id: string
  machineId: MachineId
  machineName: string
  faultType: string
  severity: 'Critical' | 'Warning'
  detectedAt: string
  response: string
  verification: Verification
  diagnosis?: string
  confidence?: number
  evidence?: string[]
  correctiveAction?: string
}

export type LogLevel =
  | 'info'
  | 'warn'
  | 'critical'
  | 'success'
  | 'action'

export type LogTag =
  | 'TRIGGER'
  | 'PLAN'
  | 'ACT'
  | 'CHECK'
  | 'REPORT'
  | 'SYSTEM'
  | 'SENSOR'
  | 'OPERATOR'
  | 'SIM'

export interface LogEntry {
  id: number
  time: string
  level: LogLevel
  tag: LogTag
  message: string
}

export interface Settings {
  agentEnabled: boolean
  autoResponse: boolean
  manualApproval: boolean
  tickMs: number
}

export interface SimulationState {
  tick: number
  machines: Record<MachineId, Machine>
  history: Record<ChartSensorKey, HistoryPoint[]>
  agent: AgentState
  incidents: Incident[]
  logs: LogEntry[]
  emergency: boolean
  settings: Settings
  logSeq: number
  incidentSeq: number
}

export type SimulationAction =
  | { type: 'TICK'; now: number }
  | { type: 'INJECT_FAULT'; id: MachineId; fault: FaultType; now: number }
  | { type: 'ISOLATE'; id: MachineId; now: number }
  | { type: 'RESTORE'; id: MachineId; now: number }
  | { type: 'EMERGENCY_STOP'; now: number }
  | { type: 'RELEASE_EMERGENCY'; now: number }
  | { type: 'TOGGLE_AGENT'; now: number }
  | { type: 'SET_AUTO_RESPONSE'; value: boolean; now: number }
  | { type: 'SET_MANUAL_APPROVAL'; value: boolean; now: number }
  | { type: 'APPROVE_PLAN'; now: number }
  | { type: 'REJECT_PLAN'; now: number }
  | { type: 'SET_TICK'; ms: number }
  | { type: 'RESET'; now: number }