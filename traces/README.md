# SENTINEL AI – Execution Traces

## Purpose

This directory documents representative execution traces of the SENTINEL AI autonomous industrial monitoring simulation.

Each execution follows the agent lifecycle:

**Trigger → Plan → Act → Check → Report**

## Trace 01 – Thermal Overload

**Trigger:** Motor M-01 reports abnormal temperature and vibration readings.

**Plan:** The agent evaluates sensor readings, identifies a thermal overload, and selects machine isolation as the corrective action.

**Act:** The simulated isolation action is executed.

**Check:** The agent verifies that the machine is isolated.

**Report:** An incident report is generated and recorded in the audit log.

**Expected result:** Verified incident and isolated machine.

## Trace 02 – Mechanical Imbalance

**Trigger:** Abnormal vibration is detected.

**Plan:** The agent identifies a mechanical imbalance using the simulated sensor readings.

**Act:** The affected machine is isolated in the simulation.

**Check:** The isolation state is verified.

**Report:** The incident is recorded.

**Expected result:** Verified incident and isolated machine.

## Trace 03 – Gas Leakage

**Trigger:** Gas concentration exceeds the configured threshold.

**Plan:** The agent diagnoses a simulated gas leakage.

**Act:** The affected machine is isolated.

**Check:** The agent verifies the isolation state.

**Report:** A gas leakage incident report is generated.

**Expected result:** Verified incident and isolated machine.

## Trace 04 – Electrical Overload

**Trigger:** Electrical current exceeds the configured threshold.

**Plan:** The agent diagnoses an electrical overload.

**Act:** The affected machine is isolated.

**Check:** The agent verifies the isolation state.

**Report:** The incident is recorded.

**Expected result:** Verified incident and isolated machine.

## Trace 05 – Emergency Stop

**Trigger:** The emergency stop control is activated.

**Plan:** The emergency state takes priority over normal autonomous operation.

**Act:** All simulated machines are isolated.

**Check:** The application confirms the emergency state and isolation status.

**Report:** The emergency event is recorded in the audit log.

**Expected result:** All machines remain isolated.

## Trace 06 – Kill Switch

**Trigger:** The operator disables the autonomous agent.

**Plan:** Pending autonomous actions are cancelled.

**Act:** No further autonomous corrective action is executed.

**Check:** The agent remains disabled.

**Report:** The cancellation event is recorded.

**Expected result:** Agent disabled and pending actions cancelled.

## Trace 07 – Manual Approval

**Trigger:** A critical fault occurs while manual approval mode is enabled.

**Plan:** The agent prepares a corrective action and waits for operator approval.

**Act:** The action is executed only after approval.

**Check:** The simulated machine isolation is verified.

**Report:** The incident and approval outcome are recorded.

**Expected result:** No corrective action before approval.

## Trace 08 – Rejected Plan

**Trigger:** A critical machine condition requires a corrective plan.

**Plan:** The agent presents its proposed action for approval.

**Act:** The operator rejects the plan; autonomous isolation is not performed.

**Check:** The machine remains non-isolated by that rejected plan and enters agent hold.

**Report:** The rejection is recorded.

**Expected result:** Rejected plan does not execute.

## Important Note

These are representative descriptions of application workflows, not raw exported runtime logs. Actual execution events are recorded in the application's audit log.

All machines, sensor readings, and corrective actions are simulated. No physical industrial equipment is controlled.