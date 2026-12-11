import type {
  Binding,
  MemoryState,
} from "@/features/execution/domain/execution";

export type BindingOwner =
  | { kind: "local"; frameId: string }
  | { kind: "field"; objectId: string }
  | { kind: "static" };
export type MemorySelection =
  | { kind: "object"; objectId: string }
  | { kind: "frame"; frameId: string }
  | { kind: "binding"; owner: BindingOwner; name: string };

export function sameOwner(left: BindingOwner, right: BindingOwner): boolean {
  return left.kind === "static"
    ? right.kind === "static"
    : left.kind === "local"
      ? right.kind === "local" && left.frameId === right.frameId
      : right.kind === "field" && left.objectId === right.objectId;
}

export function isBindingSelected(
  selection: MemorySelection | null,
  owner: BindingOwner,
  name: string,
): boolean {
  return (
    selection?.kind === "binding" &&
    selection.name === name &&
    sameOwner(selection.owner, owner)
  );
}

export function findBinding(
  state: MemoryState,
  owner: BindingOwner,
  name: string,
): Binding | undefined {
  const bindings =
    owner.kind === "static"
      ? state.staticFields
      : owner.kind === "local"
        ? state.frames.find((frame) => frame.id === owner.frameId)?.locals
        : state.heap.find((object) => object.id === owner.objectId)?.fields;
  return bindings?.find((binding) => binding.name === name);
}

export function selectedTargetId(
  state: MemoryState,
  selection: MemorySelection | null,
): string | null {
  if (selection?.kind === "object") return selection.objectId;
  if (selection?.kind !== "binding") return null;
  const value = findBinding(state, selection.owner, selection.name)?.value;
  return value?.kind === "reference" ? value.objectId : null;
}
