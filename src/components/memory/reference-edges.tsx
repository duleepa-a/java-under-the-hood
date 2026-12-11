import { useId } from "react";
import type { MemorySelection } from "@/features/memory/domain/runtime-selection";
import { isBindingSelected } from "@/features/memory/domain/runtime-selection";
import type { MeasuredEdge } from "./use-reference-geometry";

export function ReferenceEdges({
  edges,
  selection,
  targetId,
}: {
  edges: readonly MeasuredEdge[];
  selection: MemorySelection | null;
  targetId: string | null;
}) {
  const markerId = `reference-arrow-${useId().replaceAll(":", "")}`;
  return (
    <svg className="reference-edges" aria-hidden="true">
      <defs>
        <marker
          id={markerId}
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 0 L 10 5 L 0 10 z" />
        </marker>
      </defs>
      {edges.map(({ reference, path }) => {
        const highlighted =
          targetId === reference.targetId ||
          isBindingSelected(selection, reference.owner, reference.name) ||
          (selection?.kind === "frame" &&
            selection.frameId === reference.owner.frameId);
        return (
          <path
            key={reference.id}
            d={path}
            className={`reference-edge${highlighted ? " reference-edge-selected" : ""}`}
            markerEnd={`url(#${markerId})`}
            data-reference-id={reference.id}
            data-target-id={reference.targetId}
          >
            <title>
              {reference.label} → {reference.targetId}
            </title>
          </path>
        );
      })}
    </svg>
  );
}
