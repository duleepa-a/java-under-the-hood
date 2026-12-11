import type { RefCallback } from "react";
import type {
  HeapObject,
  MemoryState,
} from "@/features/execution/domain/execution";
import { affectedObjectId } from "@/features/memory/domain/event-focus";
import { selectedTargetId } from "@/features/memory/domain/runtime-selection";
import { BindingList } from "./binding-list";
import type { RuntimeInteraction } from "./runtime-interaction";

export function HeapObjectCard({
  object,
  state,
  interaction,
  anchorRef,
}: {
  object: HeapObject;
  state: MemoryState;
  interaction: RuntimeInteraction;
  anchorRef?: RefCallback<HTMLElement>;
}) {
  const selected =
    interaction.selection?.kind === "object" &&
    interaction.selection.objectId === object.id;
  const related = selectedTargetId(state, interaction.selection) === object.id;
  const affected = affectedObjectId(interaction.event) === object.id;
  const created = affected && interaction.event?.type === "OBJECT_ALLOCATED";
  return (
    <article
      ref={anchorRef}
      className={`runtime-card heap-object-card${affected ? " memory-affected" : ""}${created ? " memory-created" : ""}${selected || related ? " memory-selected" : ""}`}
      aria-label={object.id}
      data-object-id={object.id}
      data-affected={affected}
    >
      <h4>
        <button
          className="runtime-item-heading"
          aria-label={`Inspect object ${object.id}`}
          aria-pressed={selected}
          onClick={() =>
            interaction.onSelect({ kind: "object", objectId: object.id })
          }
        >
          {object.id}
        </button>
        <span className="memory-card-badges">
          {affected && (
            <span className="memory-change-badge">
              {created ? "Allocated" : "Updated"}
            </span>
          )}
          {selected || related ? (
            <span className="memory-selection-badge">
              {selected ? "Selected" : "Target"}
            </span>
          ) : null}
        </span>
      </h4>
      <BindingList
        bindings={object.fields}
        owner={{ kind: "field", objectId: object.id }}
        label={`Fields of ${object.id}`}
        interaction={interaction}
      />
    </article>
  );
}
