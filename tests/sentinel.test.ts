import { describe, it } from 'node:test'
import assert from 'node:assert/strict'

import {
  createInitialState,
  simulationReducer,
} from '../lib/sentinel/engine'

import { MACHINE_IDS } from '../lib/sentinel/config'

import type {
  FaultType,
  SimulationAction,
  SimulationState,
} from '../lib/sentinel/types'

const MACHINE_ID = MACHINE_IDS[0]
const NOW = 1800000000000

function dispatch(
  state: SimulationState,
  action: SimulationAction,
): SimulationState {
  return simulationReducer(state, action)
}

function tick(
  state: SimulationState,
  count = 1,
): SimulationState {
  let current = state

  for (let i = 0; i < count; i++) {
    current = dispatch(current, {
      type: 'TICK',
      now: NOW + i * 1000,
    })
  }

  return current
}

function createState(): SimulationState {
  return createInitialState(NOW)
}

function injectFault(
  state: SimulationState,
  fault: FaultType,
): SimulationState {
  return dispatch(state, {
    type: 'INJECT_FAULT',
    id: MACHINE_ID,
    fault,
    now: NOW,
  })
}

function runScenario(
  fault: FaultType,
): SimulationState {
  let state = createState()

  state = injectFault(state, fault)
  state = tick(state, 100)

  return state
}

function createCriticalManualApprovalState(): SimulationState {
  let state = createState()

  state = dispatch(state, {
    type: 'SET_MANUAL_APPROVAL',
    value: true,
    now: NOW,
  })

  state = injectFault(state, 'overheat')

  // Establish a confirmed critical condition.
  state.machines[MACHINE_ID].readings.temperature = 120
  state.machines[MACHINE_ID].readings.gas = 60
  state.machines[MACHINE_ID].status = 'critical'

  // Allow the agent to reach the approval stage.
  state = tick(state, 4)

  return state
}

describe('SENTINEL AI - Autonomous Agent Tests', () => {
  it('TP-01: detects and contains thermal overload', () => {
    const state = runScenario('overheat')

    assert.equal(state.incidents.length, 1)
    assert.equal(state.incidents[0].faultType, 'Thermal Overload')
    assert.equal(state.incidents[0].verification, 'Verified')
    assert.equal(state.machines[MACHINE_ID].isolated, true)
  })

  it('TP-02: detects and contains mechanical imbalance', () => {
    const state = runScenario('imbalance')

    assert.equal(state.incidents.length, 1)
    assert.equal(state.incidents[0].faultType, 'Mechanical Imbalance')
    assert.equal(state.incidents[0].verification, 'Verified')
    assert.equal(state.machines[MACHINE_ID].isolated, true)
  })

  it('TP-03: detects and contains gas leakage', () => {
    const state = runScenario('gas_leak')

    assert.equal(state.incidents.length, 1)
    assert.equal(state.incidents[0].faultType, 'Gas Leakage')
    assert.equal(state.incidents[0].verification, 'Verified')
    assert.equal(state.machines[MACHINE_ID].isolated, true)
  })

  it('TP-04: detects and contains electrical overload', () => {
    const state = runScenario('electrical_overload')

    assert.equal(state.incidents.length, 1)
    assert.equal(state.incidents[0].faultType, 'Electrical Overload')
    assert.equal(state.incidents[0].verification, 'Verified')
    assert.equal(state.machines[MACHINE_ID].isolated, true)
  })

  it('TP-05: emergency stop isolates every machine', () => {
    let state = createState()

    state = dispatch(state, {
      type: 'EMERGENCY_STOP',
      now: NOW,
    })

    assert.equal(state.emergency, true)

    for (const id of MACHINE_IDS) {
      assert.equal(state.machines[id].isolated, true)
      assert.equal(state.machines[id].status, 'isolated')
    }

    assert.equal(state.agent.stage, 'idle')
    assert.equal(state.agent.target, null)
  })

  it('TP-06: releasing emergency stop does not automatically restore machines', () => {
    let state = createState()

    state = dispatch(state, {
      type: 'EMERGENCY_STOP',
      now: NOW,
    })

    state = dispatch(state, {
      type: 'RELEASE_EMERGENCY',
      now: NOW + 1000,
    })

    assert.equal(state.emergency, false)

    for (const id of MACHINE_IDS) {
      assert.equal(state.machines[id].isolated, true)
    }
  })

  it('TP-07: kill switch cancels pending agent actions', () => {
    let state = injectFault(createState(), 'overheat')

    state = tick(state, 1)

    state = dispatch(state, {
      type: 'TOGGLE_AGENT',
      now: NOW + 2000,
    })

    assert.equal(state.settings.agentEnabled, false)
    assert.equal(state.agent.stage, 'idle')
    assert.equal(state.agent.target, null)

    assert.ok(
      state.logs.some((log) =>
        log.message.includes('Pending autonomous actions cancelled'),
      ),
    )
  })

  it('TP-08: manual approval pauses the agent before corrective action', () => {
    let state = createCriticalManualApprovalState()

    assert.equal(state.agent.stage, 'awaiting')
    assert.equal(state.machines[MACHINE_ID].isolated, false)

    state = dispatch(state, {
      type: 'APPROVE_PLAN',
      now: NOW + 5000,
    })

    assert.equal(state.agent.stage, 'act')
    assert.equal(state.machines[MACHINE_ID].isolated, true)
  })

  it('TP-09: rejected plan prevents autonomous isolation', () => {
    const state = createCriticalManualApprovalState()

    assert.equal(state.agent.stage, 'awaiting')

    const rejectedState = dispatch(state, {
      type: 'REJECT_PLAN',
      now: NOW + 5000,
    })

    assert.equal(rejectedState.agent.stage, 'idle')
    assert.equal(rejectedState.machines[MACHINE_ID].isolated, false)
    assert.equal(rejectedState.machines[MACHINE_ID].agentHold, true)
    assert.equal(rejectedState.incidents[0].verification, 'Rejected')
  })

  it('TP-10: fault injection is rejected during emergency stop', () => {
    let state = createState()

    state = dispatch(state, {
      type: 'EMERGENCY_STOP',
      now: NOW,
    })

    state = injectFault(state, 'gas_leak')

    assert.equal(state.machines[MACHINE_ID].fault, null)

    assert.ok(
      state.logs.some((log) =>
        log.message.includes('Fault injection rejected'),
      ),
    )
  })

  it('TP-11: isolated machines reject new fault injection', () => {
    let state = createState()

    state = dispatch(state, {
      type: 'ISOLATE',
      id: MACHINE_ID,
      now: NOW,
    })

    state = injectFault(state, 'imbalance')

    assert.equal(state.machines[MACHINE_ID].isolated, true)
    assert.equal(state.machines[MACHINE_ID].fault, null)
  })

  it('TP-12: disabled agent does not execute corrective actions', () => {
    let state = createState()

    state = dispatch(state, {
      type: 'TOGGLE_AGENT',
      now: NOW,
    })

    state = injectFault(state, 'overheat')
    state = tick(state, 20)

    assert.equal(state.settings.agentEnabled, false)
    assert.equal(state.agent.stage, 'idle')
    assert.equal(state.machines[MACHINE_ID].isolated, false)
    assert.equal(state.incidents.length, 0)
  })
})