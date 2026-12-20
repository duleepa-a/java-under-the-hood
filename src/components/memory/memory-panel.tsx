import { ScanLine } from "lucide-react";
import type { MemoryTab } from "@/features/memory/domain/preview";
import { BeforeRunMap } from "./before-run-map";
import { MemoryTabs } from "./memory-tabs";
import type { LiveSourceAnalysis } from "@/features/source-analysis/application/use-source-analysis";
import { ClassOverview } from "@/components/source-analysis/class-overview";
import type { ExecutionController } from "@/features/execution/application/use-execution";
import { RuntimeView } from "./runtime-view";
import { RuntimeInspector } from "./runtime-inspector";
import { MemoryLegend } from "./memory-legend";
import { EMPTY_MEMORY } from "@/features/execution/domain/execution";
import type { RuntimeInteraction } from "./runtime-interaction";

type MemoryPanelProps = {
  activeTab: MemoryTab;
  onTabSelect: (tab: MemoryTab) => void;
  analysis: LiveSourceAnalysis;
  execution: ExecutionController;
  interaction: RuntimeInteraction;
};

export function MemoryPanel({
  activeTab,
  onTabSelect,
  analysis,
  execution,
  interaction,
}: MemoryPanelProps) {
  const recorded = execution.result !== null || execution.running;
  const regions =
    activeTab === "all"
      ? (["heap", "stack", "class-data"] as const)
      : [activeTab];
  return (
    <section
      className={`memory-panel region-${activeTab}`}
      aria-labelledby="memory-heading"
    >
      <div className="panel-heading">
        <h2 id="memory-heading">
          <ScanLine size={16} />
          Memory explorer
        </h2>
        <span className="live-label">
          {recorded ? "SIMULATION" : "LIVE SOURCE"}
        </span>
      </div>
      <MemoryTabs activeTab={activeTab} onSelect={onTabSelect} />
      <div
        id="memory-content"
        role="tabpanel"
        aria-labelledby={`tab-${activeTab}`}
        tabIndex={0}
        className="memory-content"
      >
        {recorded &&
          regions.map((region) => (
            <RuntimeView
              key={region}
              state={execution.step?.state ?? null}
              tab={region}
              interaction={interaction}
            />
          ))}
        {activeTab === "class-data" && <ClassOverview analysis={analysis} />}
        {(!recorded || execution.stale) && activeTab !== "class-data" && (
          <BeforeRunMap analysis={analysis} tab={activeTab} />
        )}
      </div>
      {recorded && (
        <RuntimeInspector
          state={execution.step?.state ?? EMPTY_MEMORY}
          selection={interaction.selection}
          onClear={() => interaction.onSelect(null)}
        />
      )}
      {recorded && <MemoryLegend />}
    </section>
  );
}
