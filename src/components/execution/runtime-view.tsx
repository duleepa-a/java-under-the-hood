import {
  displayValue,
  type Binding,
  type MemoryState,
} from "@/features/execution/domain/execution";
import type { MemoryTab } from "@/features/memory/domain/preview";

function BindingTable({
  bindings,
  caption,
}: {
  bindings: readonly Binding[];
  caption: string;
}) {
  return bindings.length ? (
    <table className="source-fields runtime-bindings">
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr>
          <th scope="col">Name / type</th>
          <th scope="col">Simulated value</th>
        </tr>
      </thead>
      <tbody>
        {bindings.map((binding) => (
          <tr key={binding.name}>
            <td>
              <span className="field-type">{binding.type}</span>
              <code>{binding.name}</code>
            </td>
            <td>
              <code
                className={
                  binding.value.kind === "reference"
                    ? "runtime-reference"
                    : "field-value"
                }
              >
                {displayValue(binding.value)}
              </code>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  ) : (
    <p className="source-empty">No bindings in this state.</p>
  );
}

export function RuntimeView({
  state,
  tab,
}: {
  state: MemoryState | null;
  tab: MemoryTab;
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
          state.heap.map((object) => (
            <article
              className="runtime-card"
              key={object.id}
              aria-label={object.id}
            >
              <h4>{object.id}</h4>
              <BindingTable
                bindings={object.fields}
                caption={`Fields of ${object.id}`}
              />
            </article>
          ))
        ) : (
          <p className="runtime-empty">
            No objects have been created in this state.
          </p>
        )
      ) : tab === "stack" ? (
        state?.frames.length ? (
          [...state.frames].reverse().map((frame) => (
            <article
              className="runtime-card"
              key={frame.id}
              aria-label={frame.method}
            >
              <h4>
                {frame.method}
                <span className="source-line">{frame.id}</span>
              </h4>
              <BindingTable
                bindings={frame.locals}
                caption={`Locals in ${frame.method}`}
              />
            </article>
          ))
        ) : (
          <p className="runtime-empty">No active frames in this state.</p>
        )
      ) : (
        <article className="runtime-card">
          <h4>{state?.className ?? "Class not prepared yet"}</h4>
          <BindingTable
            bindings={state?.staticFields ?? []}
            caption="Recorded static fields"
          />
        </article>
      )}
    </section>
  );
}
