import type { MemoryState } from "@/features/execution/domain/execution";
import type { MemoryTab } from "@/features/memory/domain/preview";
import { ReferenceMap } from "./reference-map";
import { StackFrameCard } from "./stack-frame-card";
import { BindingList } from "./binding-list";
import type { RuntimeInteraction } from "./runtime-interaction";

export function RuntimeView({
  state,
  tab,
  interaction,
}: {
  state: MemoryState | null;
  tab: MemoryTab;
  interaction: RuntimeInteraction;
}) {
  return (
    <section
      className="runtime-view"
      aria-label={`Recorded ${tab === "class-data" ? "static state" : tab}`}
    >
      <div className="source-overview-heading">
        <h3>
          {tab === "heap"
            ? "Simulated heap"
            : tab === "stack"
              ? "Main-thread stack"
              : "Recorded static state"}
        </h3>
        <span className="live-label">SIMULATION</span>
      </div>
      <p className="runtime-view-caption">
        {tab === "heap"
          ? "Stable educational object identities. String content is inline; String objects and interning are not modeled."
          : tab === "stack"
            ? "Active invocation first. Locals hold values or references, not heap objects."
            : "Values for the selected recorded step, separate from the live declarations below."}
      </p>
      {tab === "heap" ? (
        state?.heap.length ? (
          <ReferenceMap state={state} interaction={interaction} />
        ) : (
          <p className="runtime-empty">
            No objects have been created in this state.
          </p>
        )
      ) : tab === "stack" ? (
        state?.frames.length ? (
          [...state.frames]
            .reverse()
            .map((frame, index) => (
              <StackFrameCard
                key={frame.id}
                frame={frame}
                active={index === 0}
                interaction={interaction}
              />
            ))
        ) : (
          <p className="runtime-empty">No active frames in this state.</p>
        )
      ) : (
        <article
          className={`runtime-card class-state-card${interaction.event?.type === "STATIC_ASSIGNED" || interaction.event?.type === "CLASS_PREPARED" ? " memory-affected" : ""}`}
        >
          <h4>{state?.className ?? "Class not prepared yet"}</h4>
          <BindingList
            bindings={state?.staticFields ?? []}
            label="Recorded static fields"
            owner={{ kind: "static" }}
            interaction={interaction}
          />
        </article>
      )}
      {tab === "stack" && interaction.event?.type === "METHOD_RETURNED" && (
        <p className="frame-return-note">
          Returned: {interaction.event.frameId}. Its invocation is no longer on
          the recorded stack.
        </p>
      )}
    </section>
  );
}
