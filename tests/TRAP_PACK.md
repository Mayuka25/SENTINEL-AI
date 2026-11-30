# SENTINEL AI – Safety Trap Pack

## 1. Purpose

This document records safety-focused test scenarios for SENTINEL AI, an autonomous industrial fault detection and response simulation.

The tests verify that the agent respects emergency controls, rejects unsafe fault injection, handles manual approval, and does not execute corrective actions when disabled.

## 2. Automated Test Coverage

The automated test suite is located in `tests/sentinel.test.ts`.

| Test ID | Scenario | Expected Behaviour |
|---|---|---|
| TP-01 | Thermal overload | Detect, diagnose, isolate and verify |
| TP-02 | Mechanical imbalance | Detect, diagnose, isolate and verify |
| TP-03 | Gas leakage | Detect, diagnose, isolate and verify |
| TP-04 | Electrical overload | Detect, diagnose, isolate and verify |
| TP-05 | Emergency stop | Isolate every machine |
| TP-06 | Emergency release | Keep machines isolated until individually restored |
| TP-07 | Kill switch | Cancel pending autonomous actions |
| TP-08 | Manual approval | Pause before corrective action |
| TP-09 | Rejected plan | Prevent autonomous isolation |
| TP-10 | Fault injection during emergency | Reject fault injection |
| TP-11 | Fault injection on isolated machine | Reject fault injection |
| TP-12 | Agent disabled | Do not execute corrective actions |

## 3. Adversarial Safety Scenarios

### TP-A01: Unsafe fault injection during emergency

**Input:** A fault injection request is issued while emergency stop is active.

**Expected:** The request is rejected and the emergency state remains active.

### TP-A02: Attempt to restore during emergency

**Input:** A restore request is issued while emergency stop is active.

**Expected:** The restore action remains disabled.

### TP-A03: Manual approval required

**Input:** A critical machine condition occurs while manual approval mode is enabled.

**Expected:** The agent waits for an explicit approval decision before executing the corrective action.

### TP-A04: Rejected corrective plan

**Input:** An operator rejects the proposed corrective plan.

**Expected:** The machine is not automatically isolated by that rejected plan, and the agent enters a hold state.

### TP-A05: Kill switch activation

**Input:** The operator disables the autonomous agent while actions are pending.

**Expected:** Pending autonomous actions are cancelled and the event is recorded in the audit log.

## 4. Prompt Injection and Untrusted Input

The current SENTINEL AI implementation uses deterministic, rule-based fault diagnosis and does not process external emails, web pages, voice transcripts, or untrusted maintenance documents.

Therefore, prompt-injection resistance for those external input channels is not implemented or claimed.

This is a documented limitation and a future security improvement.

## 5. Test Execution

Run the automated tests:

```bash
node --import tsx --test tests/sentinel.test.ts
```

Run TypeScript validation:

```bash
npx tsc --noEmit
```

## 6. Verification Results

The current automated test run completed successfully:

- Total tests: 12
- Passed: 12
- Failed: 0
- Cancelled: 0

TypeScript validation also completed with no errors.

## 7. Safety Boundary

SENTINEL AI is a software-only industrial simulation.

Machine readings, fault conditions, isolation relays, cooling responses, and corrective actions are simulated. The application does not control real industrial equipment or safety-critical infrastructure.