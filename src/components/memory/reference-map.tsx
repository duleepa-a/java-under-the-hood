import { useMemo } from "react";
import {
  displayValue,
  type MemoryState,
} from "@/features/execution/domain/execution";
import { stackReferences } from "@/features/memory/domain/recorded-references";
import {
  isBindingSelected,
  selectedTargetId,
} from "@/features/memory/domain/runtime-selection";
import { bindingChange } from "@/features/memory/domain/event-focus";
import { HeapObjectCard } from "./heap-object-card";
import { ReferenceEdges } from "./reference-edges";
import { useReferenceGeometry } from "./use-reference-geometry";
import type { RuntimeInteraction } from "./runtime-interaction";

export function ReferenceMap({
  state,
  interaction,
}: {
  state: MemoryState;
  interaction: RuntimeInteraction;
}) {
  const references = useMemo(() => stackReferences(state), [state]);
  const { canvasRef, sourceRef, targetRef, edges } =
    useReferenceGeometry(references);
  if (!state.heap.length)
    return (
      <p className="runtime-empty">
        No objects have been created in this state.
      </p>
    );
  return (
    <div className="reference-map">
      <p className="reference-map-note">
        {references.length
          ? `${references.length} active stack reference${references.length === 1 ? "" : "s"} → ${state.heap.length} heap object${state.heap.length === 1 ? "" : "s"}. Aliases share one target card.`
          : "No active stack references are shown. Objects remain recorded; this is not a garbage-collection result."}{" "}
        Arrows show stack bindings only; field/static references can be
        inspected separately.
      </p>
      <div
        className="reference-map-viewport"
        role="region"
        aria-label="Stack references to heap objects"
        tabIndex={0}
      >
        <div
          ref={canvasRef}
          className={`reference-map-canvas${references.length ? "" : " no-stack-references"}`}
        >
          {references.length > 0 && (
            <>
              <ReferenceEdges
                edges={edges}
                selection={interaction.selection}
                targetId={selectedTargetId(state, interaction.selection)}
              />
              <div className="reference-sources">
                <h4 className="graph-column-label">MAIN · STACK REFERENCES</h4>
                {references.map((reference) => {
                  const change = bindingChange(
                    interaction.event,
                    reference.owner,
                    reference.name,
                  );
                  return (
                    <button
                      key={reference.id}
                      ref={(element) => sourceRef(reference.id, element)}
                      className={`reference-source${change ? " binding-changed" : ""}`}
                      aria-label={`Inspect reference ${reference.name} in ${reference.method} to ${reference.targetId}`}
                      aria-pressed={isBindingSelected(
                        interaction.selection,
                        reference.owner,
                        reference.name,
                      )}
                      data-source-id={reference.id}
                      data-affected={Boolean(change)}
                      onClick={() =>
                        interaction.onSelect({
                          kind: "binding",
                          owner: reference.owner,
                          name: reference.name,
                        })
                      }
                    >
                      <span className="reference-source-method">
                        {reference.method} · {reference.owner.frameId}
                      </span>
                      <strong>{reference.name}</strong>
                      <code>
                        {displayValue({
                          kind: "reference",
                          objectId: reference.targetId,
                        })}
                      </code>
                      {change && (
                        <span className="memory-change-badge">{change}</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </>
          )}
          <div className="reference-targets">
            <h4 className="graph-column-label">HEAP · OBJECT IDENTITIES</h4>
            {state.heap.map((object) => (
              <HeapObjectCard
                key={object.id}
                object={object}
                state={state}
                interaction={interaction}
                anchorRef={(element) => targetRef(object.id, element)}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
