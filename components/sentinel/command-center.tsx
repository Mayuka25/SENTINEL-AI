"use client";

import { useState } from "react";
import type { MachineId } from "@/lib/sentinel/types";
import { ActivityFeed } from "./activity-feed";
import { AgentWorkflow } from "./agent-workflow";
import { FactoryViewport } from "./factory-viewport";
import { FaultInjection } from "./fault-injection";
import { IncidentTable } from "./incident-table";
import { MachineDetailDialog } from "./machine-detail-dialog";
import { MachineGrid } from "./machine-cards";
import { SafetyControls, SafetyStatus } from "./safety-controls";
import { SensorCharts } from "./sensor-charts";
import { SettingsView } from "./settings-view";
import { MobileNav, NAV_ITEMS, Sidebar, type ViewId } from "./sidebar";
import { SimulationProvider } from "./simulation-provider";
import { SplineControlProvider } from "./spline-control-provider";
import { StatCards } from "./stat-cards";
import { TopHeader } from "./top-header";

function View({
  view,
  onSelect,
}: {
  view: ViewId;
  onSelect: (id: MachineId) => void;
}) {
  switch (view) {
    case "overview":
      return (
        <>
          <StatCards />
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_360px]">
            <FactoryViewport onSelectMachine={onSelect} />
            <div className="flex flex-col gap-6">
              <FaultInjection />
              <SafetyStatus />
            </div>
          </div>
          <MachineGrid onSelectMachine={onSelect} />
          <SensorCharts />
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_440px]">
            <AgentWorkflow />
            <ActivityFeed maxHeight="max-h-[260px]" />
          </div>
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_400px]">
            <IncidentTable limit={5} />
            <SafetyControls />
          </div>
        </>
      );
    case "factory":
      return (
        <>
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_360px]">
            <FactoryViewport onSelectMachine={onSelect} tall />
            <div className="flex flex-col gap-6">
              <FaultInjection />
              <ActivityFeed maxHeight="max-h-[220px]" />
            </div>
          </div>
          <MachineGrid onSelectMachine={onSelect} />
        </>
      );
    case "machines":
      return (
        <>
          <StatCards />
          <MachineGrid onSelectMachine={onSelect} />
          <SensorCharts />
        </>
      );
    case "agent":
      return (
        <>
          <AgentWorkflow />
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_360px]">
            <ActivityFeed maxHeight="max-h-[560px]" />
            <FaultInjection />
          </div>
        </>
      );
    case "incidents":
      return (
        <>
          <StatCards />
          <IncidentTable />
        </>
      );
    case "safety":
      return (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[420px_1fr]">
          <SafetyControls />
          <div className="flex flex-col gap-6">
            <AgentWorkflow />
            <FaultInjection />
          </div>
        </div>
      );
    case "settings":
      return <SettingsView />;
  }
}

export function CommandCenter() {
  const [view, setView] = useState<ViewId>("overview");
  const [selected, setSelected] = useState<MachineId | null>(null);
  const title = NAV_ITEMS.find((n) => n.id === view)?.label;

  return (
    <SimulationProvider>
      <SplineControlProvider>
        <div className="flex min-h-dvh">
          <Sidebar view={view} onNavigate={setView} />
          <div className="flex min-w-0 flex-1 flex-col">
            <TopHeader />
            <MobileNav view={view} onNavigate={setView} />
            <main className="flex flex-1 flex-col gap-6 p-4 md:p-6">
              <div className="flex items-end justify-between">
                <div>
                  <p className="font-mono text-[10px] tracking-[0.24em] text-muted-foreground">
                    COMMAND CENTRE
                  </p>
                  <h2 className="text-xl font-semibold tracking-tight text-balance">
                    {title}
                  </h2>
                </div>
              </div>
              <div
                key={view}
                className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-2 duration-500"
              >
                <View view={view} onSelect={setSelected} />
              </div>
            </main>
          </div>
        </div>
        <MachineDetailDialog
          machineId={selected}
          onClose={() => setSelected(null)}
        />
      </SplineControlProvider>
    </SimulationProvider>
  );
}
