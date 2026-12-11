import type { ExecutionEvent } from "@/features/execution/domain/execution";
import type { BindingOwner } from "./runtime-selection";

export function bindingChange(
  event: ExecutionEvent | null,
  owner: BindingOwner,
  name: string,
): string | null {
  if (owner.kind === "local") {
    if (
      event?.type === "LOCAL_ASSIGNED" &&
      event.frameId === owner.frameId &&
      event.binding.name === name
    )
      return "Changed";
    if (event?.type === "METHOD_ENTERED" && event.frame.id === owner.frameId)
      return "Bound";
  }
  if (
    owner.kind === "field" &&
    event?.type === "FIELD_ASSIGNED" &&
    event.objectId === owner.objectId &&
    event.binding.name === name
  )
    return "Changed";
  if (owner.kind === "static") {
    if (event?.type === "CLASS_PREPARED") return "Defaulted";
    if (event?.type === "STATIC_ASSIGNED" && event.binding.name === name)
      return "Changed";
  }
  return null;
}

export function affectedObjectId(event: ExecutionEvent | null): string | null {
  return event?.type === "OBJECT_ALLOCATED"
    ? event.object.id
    : event?.type === "FIELD_ASSIGNED"
      ? event.objectId
      : null;
}

export function affectedFrameId(event: ExecutionEvent | null): string | null {
  return event?.type === "METHOD_ENTERED"
    ? event.frame.id
    : event?.type === "LOCAL_ASSIGNED" || event?.type === "METHOD_RETURNED"
      ? event.frameId
      : null;
}
