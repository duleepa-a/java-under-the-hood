import type { StackFrame } from "@/features/execution/domain/execution";
import { affectedFrameId } from "@/features/memory/domain/event-focus";
import { BindingList } from "./binding-list";
import type { RuntimeInteraction } from "./runtime-interaction";

export function StackFrameCard({
  frame,
  active,
  interaction,
}: {
  frame: StackFrame;
  active: boolean;
  interaction: RuntimeInteraction;
}) {
  const selected =
    interaction.selection?.kind === "frame" &&
    interaction.selection.frameId === frame.id;
  const affected = affectedFrameId(interaction.event) === frame.id;
  const entered = interaction.event?.type === "METHOD_ENTERED" && affected;
  return (
    <article
      className={`runtime-card stack-frame-card${affected ? " memory-affected" : ""}${selected ? " memory-selected" : ""}${entered ? " memory-created" : ""}`}
      aria-label={`${frame.method} · ${frame.id}`}
      data-frame-id={frame.id}
      data-affected={affected}
    >
      <h4>
        <button
          className="runtime-item-heading"
          aria-label={`Inspect frame ${frame.id} ${frame.method}`}
          aria-pressed={selected}
          onClick={() =>
            interaction.onSelect({ kind: "frame", frameId: frame.id })
          }
        >
          {frame.method}
        </button>
        <span className="memory-card-badges">
          {active && <span className="memory-selection-badge">Active</span>}
          {entered && <span className="memory-change-badge">Entered</span>}
        </span>
      </h4>
      <p className="frame-identity">main thread · {frame.id}</p>
      <BindingList
        bindings={frame.locals}
        owner={{ kind: "local", frameId: frame.id }}
        label={`Locals in ${frame.method} · ${frame.id}`}
        interaction={interaction}
      />
    </article>
  );
}
