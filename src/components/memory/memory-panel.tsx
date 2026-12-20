import { Eye, EyeOff, Info, ScanLine, Box } from "lucide-react";
import {
  MEMORY_TABS,
  SAMPLE_MEMORY,
} from "@/features/memory/application/sample-memory";
import type { MemoryTab } from "@/features/memory/domain/preview";
import { BeforeRunMap } from "./before-run-map";
import { MemoryTabs } from "./memory-tabs";
import { SampleCard } from "./sample-card";
import { ItemInspector } from "./item-inspector";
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
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  showSamples: boolean;
  onToggleSamples: () => void;
  isEdited: boolean;
  analysis: LiveSourceAnalysis;
  execution: ExecutionController;
  interaction: RuntimeInteraction;
};

export function MemoryPanel({
  activeTab,
  onTabSelect,
  selectedId,
  onSelect,
  showSamples,
  onToggleSamples,
  isEdited,
  analysis,
  execution,
  interaction,
}: MemoryPanelProps) {
  const tab = MEMORY_TABS.find((item) => item.id === activeTab);
  const recorded = execution.result !== null || execution.running;
  const items = activeTab === "class-data" ? [] : SAMPLE_MEMORY[activeTab];
  const selectedItem = showSamples
    ? items.find((item) => item.id === selectedId)
    : undefined;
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
        <span
          className={activeTab === "class-data" ? "live-label" : "sample-label"}
        >
          {activeTab === "class-data"
            ? recorded
              ? "SOURCE + RECORDED"
              : "LIVE SOURCE"
            : recorded
              ? "SIMULATION"
              : "SAMPLE DATA"}
        </span>
      </div>
      {!recorded && <BeforeRunMap analysis={analysis} />}
      <MemoryTabs activeTab={activeTab} onSelect={onTabSelect} />
      <div className="sample-notice">
        <Info size={14} />
        <span>
          {activeTab !== "class-data" && recorded
            ? "Educational recorded state only. This is not physical JVM memory."
            : activeTab === "class-data"
              ? recorded
                ? "Recorded static values and live source declarations are shown separately."
                : "Source declarations only. Initializers are not current runtime values."
              : isEdited
                ? "Source edited. These fixed samples do not reflect your changes."
                : "Illustrative samples only. Your code has not been executed."}
        </span>
      </div>
      <div
        id="memory-content"
        role="tabpanel"
        aria-labelledby={`tab-${activeTab}`}
        tabIndex={0}
        className="memory-content"
      >
        {activeTab === "class-data" ? (
          <>
            {recorded && (
              <RuntimeView
                state={execution.step?.state ?? null}
                tab={activeTab}
                interaction={interaction}
              />
            )}
            <ClassOverview analysis={analysis} />
          </>
        ) : recorded ? (
          <RuntimeView
            state={execution.step?.state ?? null}
            tab={activeTab}
            interaction={interaction}
          />
        ) : (
          <>
            <div className="region-heading">
              <div>
                <h3>{tab?.label}</h3>
                <p>{tab?.description}</p>
              </div>
              <button
                className="subtle-button"
                onClick={onToggleSamples}
                aria-pressed={showSamples}
              >
                {showSamples ? <EyeOff size={14} /> : <Eye size={14} />}
                {showSamples ? "Hide samples" : "Show samples"}
              </button>
            </div>
            {showSamples ? (
              <div className="memory-canvas">
                <div className="canvas-label">
                  <span className="region-dot" />
                  {activeTab === "heap"
                    ? "SAMPLE OBJECTS"
                    : activeTab === "stack"
                      ? "SAMPLE CALL STACK"
                      : "SAMPLE CLASS OVERVIEW"}
                  <span>{items.length.toString().padStart(2, "0")}</span>
                </div>
                <div className="sample-grid">
                  {items.map((item) => (
                    <SampleCard
                      key={item.id}
                      item={item}
                      selected={selectedId === item.id}
                      onSelect={() => onSelect(item.id)}
                    />
                  ))}
                </div>
                <p className="canvas-caption">
                  {activeTab === "heap"
                    ? "Two instances. Independent fields. One shared class."
                    : activeTab === "stack"
                      ? "Local references point to objects in the heap."
                      : "A logical class-level view. Implementation details vary."}
                </p>
              </div>
            ) : (
              <div className="memory-empty">
                <Box size={30} />
                <h4>No memory state to display</h4>
                <p>
                  No execution has been recorded. Show the samples to explore
                  the interface.
                </p>
                <button className="secondary-button" onClick={onToggleSamples}>
                  Show sample data
                </button>
              </div>
            )}
          </>
        )}
      </div>
      {recorded && (
        <RuntimeInspector
          state={execution.step?.state ?? EMPTY_MEMORY}
          selection={interaction.selection}
          onClear={() => interaction.onSelect(null)}
        />
      )}
      {activeTab !== "class-data" && !recorded && (
        <ItemInspector item={selectedItem} onClose={() => onSelect(null)} />
      )}
      {recorded ? (
        <MemoryLegend />
      ) : (
        <div className="memory-legend">
          <span>
            <i className="legend-heap" />
            Heap objects
          </span>
          <span>
            <i className="legend-stack" />
            Stack frames
          </span>
          <span>
            <i className="legend-class" />
            Class data
          </span>
        </div>
      )}
    </section>
  );
}
