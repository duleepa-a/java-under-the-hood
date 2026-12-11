import {
  displayValue,
  type Binding,
} from "@/features/execution/domain/execution";
import { bindingChange } from "@/features/memory/domain/event-focus";
import {
  isBindingSelected,
  type BindingOwner,
} from "@/features/memory/domain/runtime-selection";
import type { RuntimeInteraction } from "./runtime-interaction";

export function BindingList({
  bindings,
  owner,
  label,
  interaction,
}: {
  bindings: readonly Binding[];
  owner: BindingOwner;
  label: string;
  interaction: RuntimeInteraction;
}) {
  if (!bindings.length)
    return <p className="source-empty">No bindings in this state.</p>;
  return (
    <ul className="binding-list" aria-label={label}>
      {bindings.map((binding) => {
        const change = bindingChange(interaction.event, owner, binding.name);
        const selected = isBindingSelected(
          interaction.selection,
          owner,
          binding.name,
        );
        return (
          <li key={binding.name}>
            <button
              className={`binding-row${change ? " binding-changed" : ""}`}
              aria-label={`Inspect ${binding.name} in ${label}`}
              aria-pressed={selected}
              data-affected={Boolean(change)}
              onClick={() =>
                interaction.onSelect({
                  kind: "binding",
                  owner,
                  name: binding.name,
                })
              }
            >
              <span>
                <span className="field-type">{binding.type}</span>
                <code>{binding.name}</code>
              </span>
              <span className="binding-value-group">
                <code
                  key={change ? interaction.step : "value"}
                  className={`binding-value ${binding.value.kind === "reference" ? "runtime-reference" : "field-value"}${change ? " value-updated" : ""}`}
                >
                  {displayValue(binding.value)}
                </code>
                {change && (
                  <span className="memory-change-badge">{change}</span>
                )}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
