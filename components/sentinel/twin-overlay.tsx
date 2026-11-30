"use client";

import {
  Bot,
  Link2,
  Lock,
  LockOpen,
  OctagonX,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";
import { MACHINE_IDS } from "@/lib/sentinel/config";
import { ASSET_MAP, type AssetVisualState } from "@/lib/sentinel/spline-map";
import type { Machine, MachineId } from "@/lib/sentinel/types";
import { cn } from "@/lib/utils";
import { MACHINE_ICONS } from "./primitives";
import { useSimulation } from "./simulation-provider";
import { useSplineControl } from "./spline-control-provider";

export const VISUAL_META: Record<
  AssetVisualState,
  {
    label: string;
    text: string;
    border: string;
    bg: string;
    dot: string;
    glow: string;
  }
> = {
  normal: {
    label: "Normal",
    text: "text-success",
    border: "border-success/30",
    bg: "bg-success/10",
    dot: "bg-success",
    glow: "",
  },
  fault: {
    label: "Fault",
    text: "text-danger",
    border: "border-danger/50",
    bg: "bg-danger/15",
    dot: "bg-danger animate-pulse",
    glow: "shadow-[0_0_24px_-6px_var(--color-danger)]",
  },
  isolated: {
    label: "Isolated",
    text: "text-warning",
    border: "border-warning/50",
    bg: "bg-warning/10",
    dot: "bg-warning",
    glow: "",
  },
  recovery: {
    label: "Recovery",
    text: "text-primary",
    border: "border-primary/50",
    bg: "bg-primary/10",
    dot: "bg-primary",
    glow: "",
  },
  emergency: {
    label: "E-Stop",
    text: "text-danger",
    border: "border-danger/50",
    bg: "bg-danger/15",
    dot: "bg-danger animate-pulse",
    glow: "",
  },
};

function MachineChip({
  machine,
  visual,
  onSelect,
}: {
  machine: Machine;
  visual: AssetVisualState;
  onSelect: () => void;
}) {
  const Icon = MACHINE_ICONS[machine.kind];
  const meta = VISUAL_META[visual];
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-label={`${machine.id} ${machine.name}, 3D state ${meta.label}. Open details`}
      className={cn(
        "glass flex w-full items-center gap-2.5 rounded-lg border px-3 py-2 text-left transition-colors hover:bg-primary/10",
        meta.border,
        meta.glow,
      )}
    >
      <span
        className={cn(
          "flex size-8 shrink-0 items-center justify-center rounded-md border",
          meta.border,
          meta.bg,
        )}
      >
        <Icon className={cn("size-4", meta.text)} aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-mono text-[10px] tracking-[0.18em] text-primary">
          {machine.id}
        </span>
        <span className="block truncate text-xs font-medium text-foreground">
          {machine.name}
        </span>
      </span>
      <span className="flex flex-col items-end gap-0.5">
        <span className={cn("font-mono text-xs tabular-nums", meta.text)}>
          {machine.readings.temperature.toFixed(1)}°C
        </span>
        <span
          className={cn(
            "flex items-center gap-1 font-mono text-[9px] tracking-[0.14em] uppercase",
            meta.text,
          )}
        >
          <span className={cn("size-1.5 rounded-full", meta.dot)} aria-hidden />
          {meta.label}
        </span>
      </span>
    </button>
  );
}

function StatusBanner() {
  const { state } = useSimulation();
  const { visualStates } = useSplineControl();

  let banner: {
    icon: typeof OctagonX;
    tone: string;
    title: string;
    detail: string;
  } | null = null;
  const byState = (s: AssetVisualState) =>
    MACHINE_IDS.filter((id) => visualStates[id] === s);
  const names = (ids: MachineId[]) =>
    ids.map((id) => `${id} ${state.machines[id].name}`).join(" · ");

  if (state.emergency) {
    banner = {
      icon: OctagonX,
      tone: "border-danger bg-danger/20 text-danger",
      title: "EMERGENCY STOP",
      detail: "All controllable assets halted · warning indicators active",
    };
  } else if (byState("fault").length) {
    banner = {
      icon: TriangleAlert,
      tone: "border-danger/60 bg-danger/15 text-danger",
      title: "FAULT DETECTED",
      detail: names(byState("fault")),
    };
  } else if (byState("isolated").length) {
    banner = {
      icon: Lock,
      tone: "border-warning/60 bg-warning/15 text-warning",
      title: "ISOLATED",
      detail: `${names(byState("isolated"))} · motion locked`,
    };
  } else if (byState("recovery").length) {
    banner = {
      icon: ShieldCheck,
      tone: "border-primary/60 bg-primary/15 text-primary",
      title: "RECOVERY",
      detail: `${names(byState("recovery"))} · verified safe, awaiting restore`,
    };
  }

  if (!banner) return null;
  return (
    <div role="status" aria-live="assertive" className="flex justify-center">
      <div
        className={cn(
          "flex items-center gap-3 rounded-lg border px-4 py-2 backdrop-blur-md",
          banner.tone,
          state.emergency && "animate-pulse",
        )}
      >
        <banner.icon className="size-5 shrink-0" aria-hidden />
        <div>
          <p className="font-mono text-xs font-bold tracking-[0.24em]">
            {banner.title}
          </p>
          <p className="text-[11px] text-foreground/80">{banner.detail}</p>
        </div>
      </div>
    </div>
  );
}

function SceneHud() {
  const { state } = useSimulation();
  const { visualStates, report } = useSplineControl();
  const robots = (["ROBOT-A", "ROBOT-B"] as const).map((id) => ({
    id,
    label: ASSET_MAP[id].label,
    visual: visualStates[id],
  }));
  const missing = report?.missing ?? [];

  return (
    <div className="flex flex-col items-end gap-1 rounded-md bg-background/70 px-2.5 py-2 font-mono text-[10px] tracking-[0.16em] text-muted-foreground backdrop-blur-sm">
      <span>TICK · {String(state.tick).padStart(5, "0")}</span>
      <span>SYNC · {state.settings.tickMs}MS</span>
      {robots.map((r) => (
        <span
          key={r.id}
          className={cn(
            "flex items-center gap-1.5",
            VISUAL_META[r.visual].text,
          )}
        >
          <Bot className="size-3" aria-hidden />
          {r.label.toUpperCase()} ·{" "}
          {r.visual === "emergency" ? "STOPPED" : "RUNNING"}
        </span>
      ))}
      {report && (
        <>
          <span
            className="flex items-center gap-1.5"
            title={
              missing.map((m) => `${m.asset}: ${m.name}`).join("\n") ||
              undefined
            }
          >
            <Link2 className="size-3" aria-hidden />
            LINK · {report.resolved} OBJ
            {missing.length > 0 && (
              <span className="text-warning">· {missing.length} MISSING</span>
            )}
          </span>
          <span
            className={cn(
              "flex items-center gap-1.5",
              report.motionLock === "unavailable" && "text-warning",
            )}
            title={
              report.motionLock === "unavailable"
                ? "Scene animation bridge not found. Isolation is visual only; configure animation events in Spline to stop motion."
                : undefined
            }
          >
            {report.motionLock === "active" ? (
              <Lock className="size-3" aria-hidden />
            ) : (
              <LockOpen className="size-3" aria-hidden />
            )}
            MOTION CTRL · {report.motionLock.toUpperCase()}
          </span>
        </>
      )}
    </div>
  );
}

export function TwinOverlay({
  onSelectMachine,
}: {
  onSelectMachine: (id: MachineId) => void;
}) {
  const { state } = useSimulation();
  const { visualStates } = useSplineControl();
  return (
    <>
      <div className="pointer-events-none absolute top-0 right-0 p-4">
        <SceneHud />
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col gap-3 bg-gradient-to-t from-background/90 via-background/50 to-transparent p-3 pt-10">
        <StatusBanner />
        <ul className="pointer-events-auto grid grid-cols-2 gap-2 md:grid-cols-4">
          {MACHINE_IDS.map((id) => (
            <li key={id}>
              <MachineChip
                machine={state.machines[id]}
                visual={visualStates[id]}
                onSelect={() => onSelectMachine(id)}
              />
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
