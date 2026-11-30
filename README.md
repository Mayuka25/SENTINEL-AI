# SENTINEL AI
### Autonomous Industrial Fault Detection, Diagnosis & Response Agent

<p align="center">
  <strong>Intelligent Industrial Monitoring · Autonomous Response · Safety-First Operations</strong>
</p>

## 🚀 Live Demo

**Access SENTINEL AI:** https://sentinel-ai-agent-sigma.vercel.app/

**GitHub Repository:** https://github.com/Mayuka25/SENTINEL-AI

Explore the interactive factory simulation, inject industrial faults, observe autonomous diagnosis and containment, and review generated incident reports.

---

## 📌 Overview

SENTINEL AI is a software-based autonomous industrial monitoring and response agent designed to detect abnormal machine conditions, diagnose potential faults, execute simulated corrective actions, verify outcomes, and generate incident reports.

It demonstrates an autonomous industrial response workflow through an interactive simulated factory environment containing four industrial assets.

Unlike a conventional monitoring dashboard, SENTINEL AI demonstrates a complete decision-making and execution cycle:

**Trigger → Plan → Act → Check → Report**

---

## 🎯 Problem Statement

Industrial equipment failures can cause production downtime, equipment damage, operational disruption, and safety risks.

Traditional monitoring systems often depend on human operators to interpret sensor readings, identify potential faults, and determine corrective actions.

SENTINEL AI demonstrates how an autonomous agent can monitor industrial assets, evaluate sensor evidence, diagnose abnormal conditions, execute predefined safe responses, verify the results, and document incidents.

---

## ✨ Key Features

- **Autonomous Fault Detection:** Identifies critical abnormalities in simulated machine sensor readings.
- **Multi-Scenario Fault Diagnosis:** Supports four different industrial fault scenarios.
- **Autonomous Corrective Actions:** Executes simulated containment actions.
- **Outcome Verification:** Checks whether predefined containment conditions have been achieved.
- **Interactive 3D Factory:** Visualizes industrial machines and robotic activity.
- **Live Machine Monitoring:** Displays simulated industrial sensor readings and machine status.
- **Incident Reporting:** Automatically generates incident records and downloadable PDF reports.
- **Audit Trail:** Records agent triggers, decisions, actions, verification and reports.
- **Emergency Stop:** Provides an emergency shutdown mechanism.
- **Kill Switch:** Cancels pending autonomous actions.
- **Manual Approval Mode:** Supports approval-based response execution.

---

## 🏭 Supported Industrial Fault Scenarios

| Fault Scenario | Detection Evidence | Simulated Corrective Action |
|---|---|---|
| Thermal Overload | Abnormal temperature rise | Isolation, simulated cooling and load rerouting |
| Mechanical Imbalance | Excessive mechanical vibration | Isolation and mechanical containment |
| Gas Leakage | Increasing gas concentration | Isolation and simulated gas containment |
| Electrical Overload | Excessive electrical current | Isolation and electrical containment |

### Simulated Industrial Assets

| Asset ID | Machine |
|---|---|
| M-01 | Motor Station |
| M-02 | Pump Station |
| M-03 | Compressor Station |
| M-04 | Conveyor System |

---

## 🤖 Autonomous Agent Workflow

SENTINEL AI follows a five-stage autonomous execution pipeline.

### 1. TRIGGER — Detect

- Monitors simulated sensor readings.
- Identifies critical threshold violations.
- Collects sensor evidence.
- Opens an incident when a critical fault is confirmed.

### 2. PLAN — Diagnose

- Evaluates multiple sensor parameters.
- Identifies the diagnostic candidate.
- Calculates rule-based diagnostic confidence.
- Selects an appropriate containment strategy.

### 3. ACT — Execute

- Initiates the selected simulated corrective action.
- Opens the simulated machine isolation relay.
- Executes the configured containment response.

### 4. CHECK — Verify

- Evaluates post-action sensor conditions.
- Checks predefined safety thresholds.
- Determines whether containment has succeeded.

### 5. REPORT — Document

- Generates an incident record.
- Stores diagnosis, evidence and corrective action.
- Records verification results.
- Supports downloadable PDF reports.

After completing the workflow, the agent returns to standby monitoring.

---

## 🛡️ Safety and Reliability

SENTINEL AI incorporates multiple safety mechanisms:

- Emergency stop control.
- Kill switch for cancelling pending actions.
- Machine isolation after containment.
- Verification before incident completion.
- Audit logging of agent decisions and actions.
- Manual approval mode.

Safety controls are designed to prevent the simulated agent from treating arbitrary instructions as authorization to bypass its configured response controls.

See `SAFETY.md` for further details.

---

## 🧰 Technology Stack

| Technology | Purpose |
|---|---|
| Next.js | Application framework |
| React | User interface |
| TypeScript | Application logic and simulation |
| Tailwind CSS | Interface styling |
| Three.js ecosystem | 3D visualization support |
| Spline | Interactive factory environment |
| jsPDF | Incident report generation |
| Vercel | Application deployment |
| GitHub | Source code management |

---

## 🏗️ System Architecture

The application consists of the following major components:

**Frontend Layer**
- Dashboard and navigation.
- Machine monitoring.
- Factory visualization.
- Agent activity feed.
- Incident reporting.
- Safety controls.

**Simulation Layer**
- Virtual sensor readings.
- Industrial asset configuration.
- Fault injection.
- Machine state updates.

**Agent Layer**
- Event detection.
- Rule-based diagnosis.
- Response planning.
- Simulated action execution.
- Outcome verification.
- Incident reporting.

**Safety Layer**
- Emergency stop.
- Kill switch.
- Isolation controls.
- Approval controls.
- Audit trail.

### Important Implementation Note

SENTINEL AI is currently a software simulation and demonstration prototype.

Machine sensor readings, industrial equipment, relay operations, cooling, isolation and production rerouting are simulated. The application does not connect to physical industrial equipment, real sensors, PLCs or an OPC-UA gateway.

Fault diagnosis currently uses rule-based logic rather than a deployed machine-learning model or external LLM.

---

## ⚙️ Getting Started

### Prerequisites

- Node.js
- npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Mayuka25/SENTINEL-AI.git
```

### 2. Navigate to the Project

```bash
cd SENTINEL-AI
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Start the Development Server

```bash
npm run dev
```

### 5. Open the Application

Visit:

```text
http://localhost:3000
```

### Type Checking

```bash
npx tsc --noEmit
```

### Production Build

```bash
npm run build
```

---

## 🎬 Demonstration Guide

To explore SENTINEL AI:

1. Open the live application.
2. Navigate to Factory Simulation.
3. Explore the four industrial machines.
4. Select a target machine.
5. Choose a fault scenario.
6. Inject the fault.
7. Observe the autonomous Trigger → Plan → Act → Check → Report pipeline.
8. Review the Agent Activity Log.
9. Open Incident Reports.
10. Download the generated PDF report.
11. Explore Safety & Controls.

---

## 📂 Project Structure

```text
SENTINEL-AI/
│
├── app/
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
│
├── components/
│   ├── sentinel/
│   │   ├── activity-feed.tsx
│   │   ├── agent-workflow.tsx
│   │   ├── factory-viewport.tsx
│   │   ├── fault-injection.tsx
│   │   ├── incident-table.tsx
│   │   ├── machine-cards.tsx
│   │   ├── safety-controls.tsx
│   │   ├── simulation-provider.tsx
│   │   └── ...
│   │
│   └── ui/
│
├── lib/
│   └── sentinel/
│       ├── config.ts
│       ├── engine.ts
│       ├── types.ts
│       ├── spline-controller.ts
│       └── ...
│
├── public/
├── package.json
├── package-lock.json
└── README.md
```

---

## 🔮 Future Enhancements

- Integration with real industrial sensor gateways in controlled test environments.
- Machine-learning-based predictive maintenance.
- Historical fault pattern analysis.
- Advanced multi-machine fault correlation.
- Secure industrial protocol integration.
- Expanded adversarial-input and sensor-failure testing.

---

## 📜 License

This project is intended to be released under the MIT License. See the `LICENSE` file.

---

## 👩‍💻 Project

**SENTINEL AI — Autonomous Industrial Intelligence**

Developed for the Agentware | 72-Hour Hackathon 2026.

**GitHub:** https://github.com/Mayuka25/SENTINEL-AI

**Live Demo:** https://sentinel-ai-agent-sigma.vercel.app/
