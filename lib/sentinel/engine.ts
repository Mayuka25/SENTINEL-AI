import {
  DEFAULT_TICK_MS,
  HISTORY_LENGTH,
  MACHINE_IDS,
  MACHINE_SPECS,
  THRESHOLDS,
} from './config'

import type {
  ChartSensorKey,
  FaultType,
  HistoryPoint,
  Incident,
  LogLevel,
  LogTag,
  Machine,
  MachineId,
  MachineStatus,
  Readings,
  SimulationAction,
  SimulationState,
} from './types'

export function formatTime(ts: number) {
  return new Date(ts).toLocaleTimeString('en-GB', { hour12: false })
}

const noise = (amplitude: number) =>
  (Math.random() - 0.5) * 2 * amplitude

const approach = (value: number, target: number, rate: number) =>
  value + (target - value) * rate

const round = (value: number, digits = 1) =>
  Math.round(value * 10 ** digits) / 10 ** digits

export type Level = 'normal' | 'warning' | 'critical'

export function levelFor(
  key: keyof typeof THRESHOLDS,
  value: number,
): Level {
  const t = THRESHOLDS[key]

  if (value >= t.critical) return 'critical'
  if (value >= t.warning) return 'warning'

  return 'normal'
}

export function computeStatus(
  m: Pick<Machine, 'isolated' | 'readings' | 'ratedCurrent'>,
): MachineStatus {
  if (m.isolated) return 'isolated'

  const levels: Level[] = [
    levelFor('temperature', m.readings.temperature),
    levelFor('vibration', m.readings.vibration),
    levelFor('gas', m.readings.gas),
  ]

  const currentWarning = m.ratedCurrent * 1.1
  const currentCritical = m.ratedCurrent * 1.3

  if (m.readings.current >= currentCritical) {
    levels.push('critical')
  } else if (m.readings.current >= currentWarning) {
    levels.push('warning')
  }

  if (levels.includes('critical')) return 'critical'
  if (levels.includes('warning')) return 'warning'

  return 'running'
}

/* --------------------------------------------------
   SENSOR SIMULATION
-------------------------------------------------- */

function stepReadings(m: Machine): Readings {
  const b = m.baseline
  const r = m.readings

  if (m.isolated) {
    return {
      temperature: round(
        Math.max(26, approach(r.temperature, 28, 0.12) + noise(0.2)),
      ),

      vibration: round(
        Math.max(0, approach(r.vibration, 0, 0.45)),
        2,
      ),

      current: round(
        Math.max(0, approach(r.current, 0, 0.55)),
      ),

      gas: round(
        Math.max(0, approach(r.gas, b.gas * 0.5, 0.2) + noise(0.3)),
      ),
    }
  }

  switch (m.fault) {
    case 'overheat':
      return {
        temperature: round(
          Math.min(140, r.temperature + 2.8 + Math.random() * 1.4),
        ),
        vibration: round(
          approach(r.vibration, b.vibration * 2.1, 0.12) + noise(0.12),
          2,
        ),
        current: round(
          approach(r.current, b.current * 1.4, 0.12) + noise(0.6),
        ),
        gas: round(r.gas + 2.4 + Math.random() * 1.6),
      }

    case 'imbalance':
      return {
        temperature: round(
          approach(r.temperature, b.temperature + 12, 0.08) + noise(0.4),
        ),
        vibration: round(
          Math.min(12, r.vibration + 0.45 + Math.random() * 0.3),
          2,
        ),
        current: round(
          approach(r.current, b.current * 1.12, 0.08) + noise(0.4),
        ),
        gas: round(
          approach(r.gas, b.gas, 0.2) + noise(0.3),
        ),
      }

    case 'gas_leak':
      return {
        temperature: round(
          approach(r.temperature, b.temperature + 3, 0.08) + noise(0.3),
        ),
        vibration: round(
          approach(r.vibration, b.vibration, 0.2) + noise(0.08),
          2,
        ),
        current: round(
          approach(r.current, b.current, 0.2) + noise(0.4),
        ),
        gas: round(
          Math.min(100, r.gas + 4.5 + Math.random() * 1.5),
        ),
      }

    case 'electrical_overload':
      return {
        temperature: round(
          Math.min(130, r.temperature + 1.2 + Math.random() * 0.8),
        ),
        vibration: round(
          approach(r.vibration, b.vibration * 1.15, 0.1) + noise(0.08),
          2,
        ),
        current: round(
          Math.min(
            m.ratedCurrent * 2,
            r.current + Math.max(4, m.ratedCurrent * 0.08) + Math.random() * 2,
          ),
        ),
        gas: round(
          approach(r.gas, b.gas, 0.2) + noise(0.3),
        ),
      }

    default:
      return {
        temperature: round(
          approach(r.temperature, b.temperature, 0.2) + noise(0.5),
        ),
        vibration: round(
          Math.max(
            0.2,
            approach(r.vibration, b.vibration, 0.3) + noise(0.1),
          ),
          2,
        ),
        current: round(
          Math.max(
            0,
            approach(r.current, b.current, 0.3) + noise(0.7),
          ),
        ),
        gas: round(
          Math.max(
            0,
            approach(r.gas, b.gas, 0.25) + noise(0.4),
          ),
        ),
      }
  }
}

/* --------------------------------------------------
   DIAGNOSTIC ENGINE
-------------------------------------------------- */

interface Diagnosis {
  name: string
  confidence: number
  evidence: string[]
  action: string
  actionDescription: string
  verificationDescription: string
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function diagnoseFault(m: Machine): Diagnosis {
  const r = m.readings
  const baseline = m.baseline

  switch (m.fault) {
    case 'overheat': {
      const strength = clamp(
        r.temperature / THRESHOLDS.temperature.critical,
        0,
        1,
      )

      return {
        name: 'Thermal Overload',
        confidence: round(clamp(0.75 + strength * 0.23, 0.75, 0.98), 2),
        evidence: [
          `Temperature: ${r.temperature}°C (critical threshold: ${THRESHOLDS.temperature.critical}°C)`,
          `Current: ${r.current} A (baseline: ${baseline.current} A)`,
          `Vibration: ${r.vibration} mm/s`,
        ],
        action: 'Thermal containment',
        actionDescription:
          'Open isolation relay, activate simulated cooling and reroute production load.',
        verificationDescription:
          `Verify temperature below ${THRESHOLDS.temperature.warning}°C and gas below ${THRESHOLDS.gas.warning} ppm.`,
      }
    }

    case 'imbalance': {
      const strength = clamp(
        r.vibration / THRESHOLDS.vibration.critical,
        0,
        1,
      )

      return {
        name: 'Mechanical Imbalance',
        confidence: round(clamp(0.75 + strength * 0.23, 0.75, 0.98), 2),
        evidence: [
          `Vibration: ${r.vibration} mm/s (critical threshold: ${THRESHOLDS.vibration.critical} mm/s)`,
          `Baseline vibration: ${baseline.vibration} mm/s`,
          `Temperature: ${r.temperature}°C`,
        ],
        action: 'Mechanical containment',
        actionDescription:
          'Stop the affected machine, isolate its drive and hold the production line for mechanical inspection.',
        verificationDescription:
          `Verify vibration below ${THRESHOLDS.vibration.warning} mm/s and current below rated operating limits.`,
      }
    }

    case 'gas_leak': {
      const strength = clamp(
        r.gas / THRESHOLDS.gas.critical,
        0,
        1,
      )

      return {
        name: 'Gas Leakage',
        confidence: round(clamp(0.75 + strength * 0.23, 0.75, 0.98), 2),
        evidence: [
          `Gas concentration: ${r.gas} ppm (critical threshold: ${THRESHOLDS.gas.critical} ppm)`,
          `Baseline gas level: ${baseline.gas} ppm`,
          `Temperature: ${r.temperature}°C`,
        ],
        action: 'Gas safety containment',
        actionDescription:
          'Simulate emergency isolation of the affected equipment and gas supply zone. Raise a safety inspection alert.',
        verificationDescription:
          `Verify gas concentration below ${THRESHOLDS.gas.warning} ppm before maintenance clearance.`,
      }
    }

    case 'electrical_overload': {
      const strength = clamp(
        r.current / (m.ratedCurrent * 1.3),
        0,
        1,
      )

      return {
        name: 'Electrical Overload',
        confidence: round(clamp(0.75 + strength * 0.23, 0.75, 0.98), 2),
        evidence: [
          `Current: ${r.current} A (rated current: ${m.ratedCurrent} A)`,
          `Temperature: ${r.temperature}°C`,
          `Baseline current: ${baseline.current} A`,
        ],
        action: 'Electrical containment',
        actionDescription:
          'Simulate circuit breaker trip, isolate the electrical drive and prevent automatic restart.',
        verificationDescription:
          'Verify current draw reaches zero and the equipment remains isolated.',
      }
    }

    default:
      return {
        name: 'Unknown Sensor Anomaly',
        confidence: 0.5,
        evidence: ['Unclassified sensor deviation detected.'],
        action: 'Safe equipment isolation',
        actionDescription:
          'Isolate the affected equipment and request operator inspection.',
        verificationDescription:
          'Verify the equipment is isolated and readings are stable.',
      }
  }
}

/* --------------------------------------------------
   INCIDENT DIAGNOSIS RECOVERY
-------------------------------------------------- */

function getIncidentVerification(
  incident: Incident | undefined,
  m: Machine,
): {
  safe: boolean
  description: string
} {
  const faultName = incident?.faultType

  switch (faultName) {
    case 'Thermal Overload':
      return {
        safe:
          m.isolated &&
          m.readings.temperature < THRESHOLDS.temperature.warning &&
          m.readings.gas < THRESHOLDS.gas.warning,
        description:
          `Temperature below ${THRESHOLDS.temperature.warning}°C and gas below ${THRESHOLDS.gas.warning} ppm.`,
      }

    case 'Mechanical Imbalance':
      return {
        safe:
          m.isolated &&
          m.readings.vibration < THRESHOLDS.vibration.warning &&
          m.readings.current < m.ratedCurrent * 1.1,
        description:
          `Vibration below ${THRESHOLDS.vibration.warning} mm/s and current within rated limits.`,
      }

    case 'Gas Leakage':
      return {
        safe:
          m.isolated &&
          m.readings.gas < THRESHOLDS.gas.warning,
        description:
          `Gas concentration below ${THRESHOLDS.gas.warning} ppm.`,
      }

    case 'Electrical Overload':
      return {
        safe:
          m.isolated &&
          m.readings.current < 1,
        description:
          'Current draw is zero and equipment remains isolated.',
      }

    default:
      return {
        safe:
          m.isolated &&
          m.readings.current < 1,
        description:
          'Equipment is isolated and current draw is zero.',
      }
  }
}

/* --------------------------------------------------
   HISTORY AND AUDIT LOG
-------------------------------------------------- */

function historyPoint(
  time: string,
  machines: Record<MachineId, Machine>,
  key: ChartSensorKey,
): HistoryPoint {
  const point = { time } as HistoryPoint

  for (const id of MACHINE_IDS) {
    point[id] = machines[id].readings[key]
  }

  return point
}

function addLog(
  s: SimulationState,
  now: number,
  level: LogLevel,
  tag: LogTag,
  message: string,
) {
  s.logSeq += 1

  s.logs.unshift({
    id: s.logSeq,
    time: formatTime(now),
    level,
    tag,
    message,
  })

  s.logs = s.logs.slice(0, 80)
}

/* --------------------------------------------------
   INCIDENT MANAGEMENT
-------------------------------------------------- */

function openIncident(
  s: SimulationState,
  m: Machine,
  now: number,
) {
  s.incidentSeq += 1

  const id = `INC-${String(s.incidentSeq).padStart(4, '0')}`

  const diagnosis = diagnoseFault(m)

  const incident: Incident = {
    id,
    machineId: m.id,
    machineName: m.name,
    faultType: diagnosis.name,
    severity: m.status === 'critical' ? 'Critical' : 'Warning',
    detectedAt: formatTime(now),
    response: 'Analysing',
    verification: 'Pending',
    diagnosis: diagnosis.name,
    confidence: diagnosis.confidence,
    evidence: diagnosis.evidence,
    correctiveAction: diagnosis.actionDescription,
  }

  s.incidents.unshift(incident)

  m.incidentId = id

  return id
}

function updateIncident(
  s: SimulationState,
  id: string | null,
  patch: Partial<Incident>,
) {
  if (!id) return

  const incident = s.incidents.find((i) => i.id === id)

  if (incident) Object.assign(incident, patch)
}

function setStage(
  s: SimulationState,
  stage: SimulationState['agent']['stage'],
) {
  s.agent.stage = stage
  s.agent.stageTicks = 0
}

/* --------------------------------------------------
   AUTONOMOUS CORRECTIVE ACTION
-------------------------------------------------- */

function enterAct(
  s: SimulationState,
  now: number,
) {
  const id = s.agent.target

  if (!id) return

  const m = s.machines[id]

  // Capture diagnosis BEFORE clearing the active fault.
  const diagnosis = diagnoseFault(m)

  updateIncident(
    s,
    s.agent.incidentId,
    {
      diagnosis: diagnosis.name,
      confidence: diagnosis.confidence,
      evidence: diagnosis.evidence,
      response: diagnosis.action,
      correctiveAction: diagnosis.actionDescription,
    },
  )

  // Simulated safe isolation.
  m.isolated = true
  m.fault = null
  m.status = computeStatus(m)

  setStage(s, 'act')

  addLog(
    s,
    now,
    'action',
    'ACT',
    `${diagnosis.action} initiated on ${id}. ${diagnosis.actionDescription}`,
  )

  addLog(
    s,
    now,
    'info',
    'ACT',
    `Isolation relay K-${id.slice(-1)}0 opened. Simulated containment command completed.`,
  )
}

/* --------------------------------------------------
   AUTONOMOUS AGENT
   Trigger → Plan → Act → Check → Report
-------------------------------------------------- */

function runAgent(
  s: SimulationState,
  now: number,
) {
  if (!s.settings.agentEnabled || s.emergency) return

  const a = s.agent

  a.stageTicks += 1

  switch (a.stage) {
    case 'idle': {
      const target = MACHINE_IDS
        .map((id) => s.machines[id])
        .find(
          (m) =>
            m.status === 'critical' &&
            !m.agentHold &&
            !m.isolated,
        )

      if (!target) return

      const isNew = !target.incidentId

      if (isNew) {
        const incId = openIncident(s, target, now)

        addLog(
          s,
          now,
          'critical',
          'TRIGGER',
          `Critical fault confirmed on ${target.id}. Incident ${incId} opened.`,
        )
      }

      if (!s.settings.autoResponse) {
        if (isNew) {
          updateIncident(
            s,
            target.incidentId,
            { response: 'Escalated to operator' },
          )

          addLog(
            s,
            now,
            'warn',
            'SYSTEM',
            'Autonomous response disabled. Escalating to on-shift operator.',
          )
        }

        return
      }

      a.target = target.id
      a.incidentId = target.incidentId

      setStage(s, 'trigger')

      const diagnosis = diagnoseFault(target)

      addLog(
        s,
        now,
        'info',
        'TRIGGER',
        `Event ingested: ${target.readings.temperature}°C / ${target.readings.vibration} mm/s / ${target.readings.current} A / ${target.readings.gas} ppm on ${target.id}.`,
      )

      addLog(
        s,
        now,
        'info',
        'TRIGGER',
        `Sensor evidence collected. Diagnostic candidate: ${diagnosis.name}.`,
      )

      return
    }

    case 'trigger': {
      if (a.stageTicks < 1 || !a.target) return

      const m = s.machines[a.target]
      const diagnosis = diagnoseFault(m)

      setStage(s, 'plan')

      addLog(
        s,
        now,
        'info',
        'PLAN',
        `Diagnosis: ${diagnosis.name}. Rule-based diagnostic confidence: ${Math.round(diagnosis.confidence * 100)}%.`,
      )

      for (const evidence of diagnosis.evidence) {
        addLog(
          s,
          now,
          'info',
          'PLAN',
          `Evidence: ${evidence}`,
        )
      }

      addLog(
        s,
        now,
        'action',
        'PLAN',
        `Plan: ${diagnosis.action}. ${diagnosis.verificationDescription}`,
      )

      updateIncident(
        s,
        a.incidentId,
        {
          response: 'Planning containment',
          diagnosis: diagnosis.name,
          confidence: diagnosis.confidence,
          evidence: diagnosis.evidence,
          correctiveAction: diagnosis.actionDescription,
        },
      )

      return
    }

    case 'plan': {
      if (a.stageTicks < 2) return

      if (s.settings.manualApproval) {
        setStage(s, 'awaiting')

        addLog(
          s,
          now,
          'warn',
          'PLAN',
          'Manual approval mode: containment plan awaiting operator sign-off.',
        )

        updateIncident(
          s,
          a.incidentId,
          { verification: 'Awaiting Approval' },
        )
      } else {
        enterAct(s, now)
      }

      return
    }

    case 'awaiting':
      return

    case 'act': {
      if (a.stageTicks < 1 || !a.target) return

      // Use the saved incident diagnosis.
      // The active machine fault is already cleared.
      const incident = s.incidents.find(
        (i) => i.id === a.incidentId,
      )

      const diagnosisName =
        incident?.diagnosis ?? incident?.faultType ?? 'Unknown Sensor Anomaly'

      const verificationDescriptions: Record<string, string> = {
        'Thermal Overload':
          `Verify temperature below ${THRESHOLDS.temperature.warning}°C and gas below ${THRESHOLDS.gas.warning} ppm.`,

        'Mechanical Imbalance':
          `Verify vibration below ${THRESHOLDS.vibration.warning} mm/s and current below rated operating limits.`,

        'Gas Leakage':
          `Verify gas concentration below ${THRESHOLDS.gas.warning} ppm before maintenance clearance.`,

        'Electrical Overload':
          'Verify current draw reaches zero and the equipment remains isolated.',
      }

      const description =
        verificationDescriptions[diagnosisName] ??
        'Verify equipment isolation and stable sensor readings.'

      setStage(s, 'check')

      addLog(
        s,
        now,
        'info',
        'CHECK',
        `Verifying ${diagnosisName} containment on ${a.target}: ${description}`,
      )

      updateIncident(
        s,
        a.incidentId,
        { verification: 'Verifying' },
      )

      return
    }

    case 'check': {
      if (!a.target) return

      const m = s.machines[a.target]

      const incident = s.incidents.find(
        (i) => i.id === a.incidentId,
      )

      // Verify using the original incident fault type.
      // Never rediagnose a fault that has already been cleared.
      const result = getIncidentVerification(incident, m)

      if (result.safe) {
        addLog(
          s,
          now,
          'success',
          'CHECK',
          `Verified: ${m.id} containment successful. Original diagnosis: ${incident?.diagnosis ?? incident?.faultType}. ${result.description}`,
        )

        updateIncident(
          s,
          a.incidentId,
          {
            verification: 'Verified',
            response: 'Containment verified · machine held isolated',
          },
        )

        setStage(s, 'report')
      } else if (a.stageTicks > 20) {
        addLog(
          s,
          now,
          'critical',
          'CHECK',
          `Verification failed on ${m.id}. Escalating to maintenance. Equipment remains isolated.`,
        )

        updateIncident(
          s,
          a.incidentId,
          {
            verification: 'Unresolved',
            response: 'Containment unresolved · maintenance required',
          },
        )

        setStage(s, 'report')
      } else if (a.stageTicks % 2 === 0) {
        addLog(
          s,
          now,
          'info',
          'CHECK',
          `${m.id} verification in progress. Temperature ${m.readings.temperature}°C, vibration ${m.readings.vibration} mm/s, current ${m.readings.current} A, gas ${m.readings.gas} ppm.`,
        )
      }

      return
    }

    case 'report': {
      if (a.stageTicks === 1) {
        const incident = s.incidents.find(
          (i) => i.id === a.incidentId,
        )

        addLog(
          s,
          now,
          'success',
          'REPORT',
          `Incident ${a.incidentId} report filed. Diagnosis: ${incident?.diagnosis ?? 'Unknown'}. Corrective action: ${incident?.correctiveAction ?? 'Safe isolation'}. ${a.target} remains ISOLATED pending maintenance clearance.`,
        )
      }

      if (a.stageTicks >= 3) {
        a.target = null
        a.incidentId = null

        setStage(s, 'idle')

        addLog(
          s,
          now,
          'info',
          'SYSTEM',
          'Agent returned to standby. Monitoring 4 simulated assets.',
        )
      }

      return
    }
  }
}

/* --------------------------------------------------
   INITIAL SIMULATION STATE
-------------------------------------------------- */

export function createInitialState(
  now: number,
  tickMs = DEFAULT_TICK_MS,
): SimulationState {
  const machines = {} as Record<MachineId, Machine>

  for (const id of MACHINE_IDS) {
    const spec = MACHINE_SPECS[id]

    const m: Machine = {
      ...spec,
      readings: { ...spec.baseline },
      status: 'running',
      fault: null,
      isolated: false,
      incidentId: null,
      agentHold: false,
    }

    machines[id] = m
  }

  const history = {
    temperature: [],
    vibration: [],
    current: [],
    gas: [],
  } as SimulationState['history']

  for (let i = HISTORY_LENGTH; i > 0; i--) {
    const time = formatTime(now - i * tickMs)

    for (
      const key of [
        'temperature',
        'vibration',
        'current',
        'gas',
      ] as const
    ) {
      const point = { time } as HistoryPoint

      for (const id of MACHINE_IDS) {
        const base = machines[id].baseline[key]

        point[id] = round(
          base + noise(
            key === 'vibration' ? 0.12 : base * 0.015,
          ),
          key === 'vibration' ? 2 : 1,
        )
      }

      history[key].push(point)
    }
  }

  const s: SimulationState = {
    tick: 0,
    machines,
    history,

    agent: {
      stage: 'idle',
      target: null,
      incidentId: null,
      stageTicks: 0,
    },

    incidents: [],
    logs: [],
    emergency: false,

    settings: {
      agentEnabled: true,
      autoResponse: true,
      manualApproval: false,
      tickMs,
    },

    logSeq: 0,
    incidentSeq: 0,
  }

  addLog(
    s,
    now,
    'info',
    'SYSTEM',
    'Connected to 4 simulated industrial assets via virtual sensor gateway.',
  )

  addLog(
    s,
    now,
    'info',
    'SYSTEM',
    'Four diagnostic scenarios loaded: thermal overload, mechanical imbalance, gas leakage and electrical overload.',
  )

  addLog(
    s,
    now,
    'success',
    'SYSTEM',
    'SENTINEL autonomous agent online. Simulated response controls armed.',
  )

  return s
}

/* --------------------------------------------------
   SIMULATION REDUCER
-------------------------------------------------- */

export function simulationReducer(
  state: SimulationState,
  action: SimulationAction,
): SimulationState {
  if (action.type === 'RESET') {
    const fresh = createInitialState(
      action.now,
      state.settings.tickMs,
    )

    addLog(
      fresh,
      action.now,
      'info',
      'SIM',
      'Simulation reset to nominal baseline.',
    )

    return fresh
  }

  if (action.type === 'SET_TICK') {
    return {
      ...state,
      settings: {
        ...state.settings,
        tickMs: action.ms,
      },
    }
  }

  const s = structuredClone(state)

  const now = action.now

  switch (action.type) {
    case 'TICK': {
      s.tick += 1

      for (const id of MACHINE_IDS) {
        const m = s.machines[id]

        const previousStatus = m.status

        m.readings = stepReadings(m)

        m.status = computeStatus(m)

        if (previousStatus !== m.status && !s.emergency) {
          if (
            m.status === 'warning' &&
            previousStatus === 'running'
          ) {
            addLog(
              s,
              now,
              'warn',
              'SENSOR',
              `${id} warning: ${m.readings.temperature}°C, ${m.readings.vibration} mm/s, ${m.readings.current} A, ${m.readings.gas} ppm.`,
            )
          } else if (m.status === 'critical') {
            addLog(
              s,
              now,
              'critical',
              'SENSOR',
              `${id} critical sensor threshold exceeded. Automatic diagnostic evaluation required.`,
            )
          }
        }
      }

      const time = formatTime(now)

      for (
        const key of [
          'temperature',
          'vibration',
          'current',
          'gas',
        ] as const
      ) {
        s.history[key].push(
          historyPoint(time, s.machines, key),
        )

        s.history[key] = s.history[key].slice(
          -HISTORY_LENGTH,
        )
      }

      runAgent(s, now)

      return s
    }

    case 'INJECT_FAULT': {
      const m = s.machines[action.id]

      if (s.emergency || m.isolated) {
        addLog(
          s,
          now,
          'warn',
          'SIM',
          `Fault injection rejected: ${m.id} is isolated or emergency stop is active.`,
        )

        return s
      }

      if (m.fault) return s

      m.fault = action.fault

      const labels: Record<FaultType, string> = {
        overheat: 'Thermal overload',
        imbalance: 'Mechanical imbalance',
        gas_leak: 'Gas leakage',
        electrical_overload: 'Electrical overload',
      }

      addLog(
        s,
        now,
        'warn',
        'SIM',
        `Fault injected: ${labels[action.fault]} scenario on ${m.id} ${m.name}.`,
      )

      return s
    }

    case 'ISOLATE': {
      const m = s.machines[action.id]

      if (m.isolated) return s

      m.isolated = true
      m.fault = null
      m.status = computeStatus(m)

      addLog(
        s,
        now,
        'action',
        'OPERATOR',
        `Operator isolated ${m.id} ${m.name}.`,
      )

      updateIncident(
        s,
        m.incidentId,
        { response: 'Manually isolated by operator' },
      )

      return s
    }

    case 'RESTORE': {
      const m = s.machines[action.id]

      if (s.emergency || !m.isolated) return s

      m.isolated = false
      m.fault = null
      m.incidentId = null
      m.agentHold = false
      m.status = computeStatus(m)

      addLog(
        s,
        now,
        'success',
        'OPERATOR',
        `${m.id} manually restored and returned to simulated service.`,
      )

      return s
    }

    case 'EMERGENCY_STOP': {
      if (s.emergency) return s

      s.emergency = true

      for (const id of MACHINE_IDS) {
        const m = s.machines[id]

        m.isolated = true
        m.fault = null
        m.status = 'isolated'
      }

      s.agent = {
        stage: 'idle',
        target: null,
        incidentId: null,
        stageTicks: 0,
      }

      addLog(
        s,
        now,
        'critical',
        'OPERATOR',
        'EMERGENCY STOP engaged. All simulated machines de-energised. Agent actions suspended.',
      )

      return s
    }

    case 'RELEASE_EMERGENCY': {
      if (!s.emergency) return s

      s.emergency = false

      addLog(
        s,
        now,
        'warn',
        'OPERATOR',
        'Emergency stop released. All machines remain isolated until individually inspected and manually restored.',
      )

      return s
    }

    case 'TOGGLE_AGENT': {
      s.settings.agentEnabled = !s.settings.agentEnabled

      if (!s.settings.agentEnabled) {
        if (s.agent.incidentId) {
          updateIncident(
            s,
            s.agent.incidentId,
            { response: 'Aborted by kill switch' },
          )
        }

        s.agent = {
          stage: 'idle',
          target: null,
          incidentId: null,
          stageTicks: 0,
        }

        addLog(
          s,
          now,
          'critical',
          'OPERATOR',
          'Kill switch engaged. AI agent offline. Pending autonomous actions cancelled.',
        )
      } else {
        addLog(
          s,
          now,
          'success',
          'OPERATOR',
          'Kill switch released. AI agent re-armed.',
        )
      }

      return s
    }

    case 'SET_AUTO_RESPONSE': {
      s.settings.autoResponse = action.value

      addLog(
        s,
        now,
        'info',
        'OPERATOR',
        `Automatic response ${action.value ? 'enabled' : 'disabled'}.`,
      )

      return s
    }

    case 'SET_MANUAL_APPROVAL': {
      s.settings.manualApproval = action.value

      addLog(
        s,
        now,
        'info',
        'OPERATOR',
        `Manual approval mode ${action.value ? 'enabled' : 'disabled'}.`,
      )

      if (
        !action.value &&
        s.agent.stage === 'awaiting'
      ) {
        enterAct(s, now)
      }

      return s
    }

    case 'APPROVE_PLAN': {
      if (s.agent.stage !== 'awaiting') return s

      addLog(
        s,
        now,
        'success',
        'OPERATOR',
        `Operator approved containment plan for ${s.agent.target}.`,
      )

      enterAct(s, now)

      return s
    }

    case 'REJECT_PLAN': {
      if (
        s.agent.stage !== 'awaiting' ||
        !s.agent.target
      ) {
        return s
      }

      s.machines[s.agent.target].agentHold = true

      updateIncident(
        s,
        s.agent.incidentId,
        {
          response: 'Plan rejected by operator',
          verification: 'Rejected',
        },
      )

      addLog(
        s,
        now,
        'warn',
        'OPERATOR',
        `Operator rejected plan for ${s.agent.target}. Agent standing down.`,
      )

      s.agent = {
        stage: 'idle',
        target: null,
        incidentId: null,
        stageTicks: 0,
      }

      return s
    }
  }

  return s
}