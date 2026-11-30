# SENTINEL AI — Safety and Security

## 1. Purpose

This document describes the safety controls, operational boundaries, and limitations of SENTINEL AI.

SENTINEL AI is a hackathon prototype for autonomous industrial fault detection and response. All machines, sensor readings, and corrective actions are simulated.

**This software must not be connected to or used to control real industrial equipment.**

## 2. Safety Principles

The system follows these principles:

- Safety controls take priority over normal agent execution.
- Corrective actions are restricted to the simulated environment.
- Critical operations can be subject to manual approval.
- Agent decisions and actions are recorded in an audit log.
- Emergency controls must be accessible during operation.
- Fault detection must not be confused with successful fault containment.

## 3. Implemented Safety Controls

### Emergency Stop

The emergency stop control halts normal simulated operation.

It prevents the simulation from continuing normal agent activity while the emergency state is active.

### Kill Switch

The kill switch is designed to stop agent execution and cancel pending simulated actions.

This provides a way to interrupt the autonomous workflow.

### Machine Isolation

The agent can isolate an affected machine in the simulation.

An isolated machine cannot proceed through normal simulated operation until it is restored using the application's controls.

### Manual Approval

The application supports a manual approval workflow for actions requiring human authorization.

The agent can wait for approval rather than proceeding automatically.

### Audit Trail

The audit log records important events, including:

- Fault detection.
- Sensor evidence.
- Diagnosis.
- Planned corrective actions.
- Executed actions.
- Verification results.
- Incident reports.
- Safety-related events.

## 4. Action Boundaries

The agent is restricted to actions implemented inside the application.

Examples include:

- Changing simulated machine states.
- Isolating a simulated machine.
- Opening a simulated relay.
- Applying a simulated cooling response.
- Recording an incident.

The application does not perform real-world switching, electrical isolation, emergency shutdown, or physical maintenance.

## 5. Input and Decision Safety

The current agent uses deterministic TypeScript rules and configured sensor thresholds.

It does not rely on external AI services or execute commands supplied by external documents or websites.

Fault diagnosis is based on predefined rules and simulated telemetry. It should not be interpreted as a certified industrial diagnosis.

The current prototype does not claim comprehensive protection against prompt injection or arbitrary hostile external inputs.

## 6. Verification

The agent records the result of its simulated corrective action.

Verification checks application state and configured simulation conditions. It does not verify the physical condition of real machinery.

A successful simulation result is not proof that a real industrial fault has been resolved.

## 7. Known Limitations

- No real sensors are connected.
- No PLC or industrial controller is connected.
- No OPC-UA integration is implemented.
- No physical machinery is controlled.
- No certified industrial safety system is provided.
- The simulation does not replace qualified engineering inspection.
- The prototype has not undergone industrial safety certification.

## 8. Responsible Use

SENTINEL AI is intended for educational demonstration, hackathon evaluation, and software prototyping.

Do not use it as a replacement for:

- Industrial emergency shutdown systems.
- Safety instrumented systems.
- Qualified maintenance personnel.
- Certified fault detection equipment.
- Industrial control system security procedures.

Any future real-world integration would require professional engineering review, independent safety validation, access controls, testing, and appropriate regulatory compliance.

## 9. Safety Commitment

SENTINEL AI demonstrates how an autonomous agent can detect a simulated fault, plan a response, execute a restricted action, verify the result, and report the outcome while maintaining visible safety controls and an audit trail.