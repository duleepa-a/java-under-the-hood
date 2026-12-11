import type { MemoryState } from "@/features/execution/domain/execution";
import type { BindingOwner } from "./runtime-selection";

export type RecordedReference = {
  id: string;
  owner: BindingOwner;
  name: string;
  label: string;
  targetId: string;
};
export type StackReference = RecordedReference & {
  owner: { kind: "local"; frameId: string };
  method: string;
};

export function stackReferences(state: MemoryState): StackReference[] {
  const objectIds = new Set(state.heap.map((object) => object.id));
  return [...state.frames].reverse().flatMap((frame) =>
    frame.locals.flatMap((binding) =>
      binding.value.kind === "reference" &&
      objectIds.has(binding.value.objectId)
        ? [
            {
              id: `${frame.id}:${binding.name}`,
              owner: { kind: "local" as const, frameId: frame.id },
              method: frame.method,
              name: binding.name,
              label: `${frame.method} · ${binding.name}`,
              targetId: binding.value.objectId,
            },
          ]
        : [],
    ),
  );
}

export function incomingReferences(
  state: MemoryState,
  objectId: string,
): RecordedReference[] {
  const locals: RecordedReference[] = stackReferences(state);
  const fields = state.heap.flatMap((object) =>
    object.fields.flatMap((binding): RecordedReference[] =>
      binding.value.kind === "reference"
        ? [
            {
              id: `${object.id}:${binding.name}`,
              owner: { kind: "field", objectId: object.id },
              name: binding.name,
              label: `${object.id}.${binding.name}`,
              targetId: binding.value.objectId,
            },
          ]
        : [],
    ),
  );
  const statics = state.staticFields.flatMap((binding): RecordedReference[] =>
    binding.value.kind === "reference"
      ? [
          {
            id: `static:${binding.name}`,
            owner: { kind: "static" },
            name: binding.name,
            label: `${state.className}.${binding.name} (static)`,
            targetId: binding.value.objectId,
          },
        ]
      : [],
  );
  return [...locals, ...fields, ...statics].filter(
    (reference) => reference.targetId === objectId,
  );
}
