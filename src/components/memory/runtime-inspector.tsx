import { MousePointer2, X } from "lucide-react";
import type { MemoryState } from "@/features/execution/domain/execution";
import { inspectMemory } from "@/features/memory/domain/inspection";
import type { MemorySelection } from "@/features/memory/domain/runtime-selection";

export function RuntimeInspector({
  state,
  selection,
  onClear,
}: {
  state: MemoryState;
  selection: MemorySelection | null;
  onClear: () => void;
}) {
  const details = selection ? inspectMemory(state, selection) : null;
  return (
    <aside
      className="item-inspector runtime-inspector"
      aria-label="Recorded item inspector"
      tabIndex={0}
    >
      <div className="inspector-heading">
        <h3>
          <MousePointer2 size={13} />
          Recorded inspector
        </h3>
        {selection ? (
          <button
            className="icon-button"
            onClick={onClear}
            aria-label="Clear recorded selection"
          >
            <X size={14} />
          </button>
        ) : (
          <span className="eyebrow">NOTHING SELECTED</span>
        )}
      </div>
      <div aria-live="polite">
        {details ? (
          <>
            <div className="inspector-item">
              <strong>{details.title}</strong>
              <span>{details.category} · Selected step</span>
            </div>
            <p>{details.description}</p>
            <dl className="inspection-facts">
              {details.facts.map((fact) => (
                <div key={fact.label}>
                  <dt>{fact.label}</dt>
                  <dd>{fact.value}</dd>
                </div>
              ))}
            </dl>
          </>
        ) : (
          <p>
            {selection
              ? "The selected item is not present at this step. Step to a state where it exists, or clear the selection."
              : "Select an object, frame, or field to inspect the selected recorded state. Selecting an item pauses playback."}
          </p>
        )}
      </div>
    </aside>
  );
}
