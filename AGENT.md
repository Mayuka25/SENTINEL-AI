# SENTINEL AI — Agent Architecture and Behaviour

## 1. Overview

SENTINEL AI is a software-based autonomous industrial fault detection, diagnosis, and response agent.

It continuously monitors simulated industrial machine telemetry, identifies abnormal operating conditions, diagnoses potential faults, plans corrective actions, executes permitted actions in a simulated environment, verifies the resulting state, and generates incident reports.

The system demonstrates an autonomous agent workflow:

**Trigger → Plan → Act → Check → Report**

All industrial equipment, sensor readings, machine isolation, relay operations, and corrective actions in this project are simulated. The application does not control real industrial machinery.

## 2. Agent Objectives

The agent is designed to:

- Monitor machine telemetry.
- Detect abnormal sensor readings.
- Identify the affected machine.
- Diagnose the likely fault using predefined rules.
- Select an appropriate corrective action.
- Execute permitted actions in the simulation.
- Verify the machine's resulting state.
- Record decisions and actions in an audit log.
- Generate an incident report.

## 3. System Architecture

The application is built using Next.js, React, and TypeScript.

### Main components

- **Simulation Engine:** Generates and updates simulated machine readings and operating states.
- **Fault Detection:** Evaluates telemetry against configured warning and critical thresholds.
- **Diagnosis Engine:** Uses deterministic rules and sensor evidence to identify likely fault categories.
- **Agent Workflow:** Coordinates the Trigger, Plan, Act, Check, and Report stages.
- **Safety Controls:** Provides emergency stop, kill switch, machine isolation, and manual approval controls.
- **Audit System:** Records important agent decisions, actions, and verification results.
- **Dashboard:** Displays machine status, telemetry, incidents, and the 3D factory simulation.

## 4. Supported Machine Assets

The simulation includes:

- Motor
- Pump
- Compressor
- Conveyor

Each asset has simulated operating parameters and sensor readings.

## 5. Supported Fault Scenarios

The agent supports four fault scenarios:

| Fault | Typical evidence | Simulated response |
|---|---|---|
| Thermal Overload | Abnormally high temperature | Isolate affected machine and apply simulated cooling response |
| Mechanical Imbalance | Abnormally high vibration | Isolate affected machine |
| Gas Leakage | Gas reading exceeds configured limits | Isolate affected machine |
| Electrical Overload | Excessive electrical current | Isolate affected machine |

The diagnosis is rule-based and uses configured thresholds and sensor evidence. It is not a trained machine-learning model.

## 6. Autonomous Agent Lifecycle

### Stage 1 — Trigger

The simulation continuously updates telemetry.

When a fault is injected or a configured abnormal condition is detected, the agent identifies the affected machine and records the available sensor readings.

### Stage 2 — Plan

The agent evaluates the fault category and supporting sensor evidence.

It determines an appropriate simulated containment action and prepares the action for execution, subject to safety controls.

### Stage 3 — Act

The agent executes the permitted corrective action in the simulated environment.

Depending on the scenario, this can include:

- Isolating the affected machine.
- Opening a simulated isolation relay.
- Applying a simulated cooling response.
- Recording the corrective action.

### Stage 4 — Check

The agent checks the resulting machine state and verification conditions.

It records whether the simulated isolation and containment actions were completed successfully.

### Stage 5 — Report

The agent records the incident outcome and generates an incident report.

The report includes available fault details, diagnosis, evidence, corrective action, and verification information.

## 7. Safety and Control Boundaries

SENTINEL AI uses simulated actions only.

The system includes:

- Emergency stop.
- Kill switch.
- Machine isolation.
- Manual approval controls.
- Restricted simulated corrective actions.
- Audit logging.

Safety controls take priority over normal agent execution. The agent must not be treated as an authority to operate real industrial equipment.

Refer to `SAFETY.md` for additional safety details.

## 8. Decision-Making Approach

The current implementation uses deterministic TypeScript logic.

The agent evaluates sensor values against configured thresholds and uses predefined diagnostic rules to select a likely fault category.

This makes the demonstration reproducible and allows the same fault scenario to be tested repeatedly.

The system does not currently depend on an external LLM, cloud AI API, real industrial sensor gateway, PLC, or OPC-UA connection.

## 9. Failure and Stop Conditions

The agent must respect the application's safety state.

Normal corrective actions are prevented or restricted when safety controls are active or when a machine is already isolated.

The kill switch is intended to cancel pending simulated agent actions. Emergency stop halts normal simulated operation.

An incident is not considered successfully contained merely because a fault was detected. The agent must also perform its simulated corrective action and record the verification result.

## 10. Auditability

The audit log records the important stages of the agent lifecycle:

- Fault trigger.
- Sensor evidence.
- Diagnosis.
- Planned response.
- Executed action.
- Verification.
- Incident report.
- Safety-related events.

This makes the agent's decisions observable during the demonstration.

## 11. Limitations

- Sensor readings are simulated.
- Industrial assets are represented in a software simulation.
- Fault diagnosis is deterministic and rule-based.
- Corrective actions do not affect physical equipment.
- Verification checks simulated state rather than physical sensor feedback.
- The project is a hackathon prototype and is not certified for industrial deployment.

## 12. Future Improvements

Possible extensions include:

- Real industrial sensor integration in a controlled test environment.
- Predictive maintenance using trained machine-learning models.
- More advanced fault correlation.
- Secure industrial protocol integration.
- Human-supervised deployment workflows.
- Persistent incident storage and analytics.
- Adversarial input testing and stronger input validation.