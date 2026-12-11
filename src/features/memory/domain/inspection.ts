import {
  displayValue,
  type MemoryState,
} from "@/features/execution/domain/execution";
import { findBinding, type MemorySelection } from "./runtime-selection";
import { incomingReferences } from "./recorded-references";

export type Inspection = {
  title: string;
  category: string;
  description: string;
  facts: readonly { label: string; value: string }[];
};

export function inspectMemory(
  state: MemoryState,
  selection: MemorySelection,
): Inspection | null {
  if (selection.kind === "object") {
    const object = state.heap.find((item) => item.id === selection.objectId);
    if (!object) return null;
    const references = incomingReferences(state, object.id);
    return {
      title: object.id,
      category: "Heap object",
      description:
        "One recorded instance with its own fields. This educational identity is stable across steps; it is not a physical address. Reference copies do not create another object.",
      facts: [
        { label: "Class", value: object.className },
        ...object.fields.map((binding) => ({
          label: `${binding.type} ${binding.name}`,
          value: displayValue(binding.value),
        })),
        {
          label: "Direct recorded references",
          value: references.length
            ? references.map((reference) => reference.label).join("; ")
            : "None shown. This is not a garbage-collection result.",
        },
      ],
    };
  }
  if (selection.kind === "frame") {
    const frame = state.frames.find((item) => item.id === selection.frameId);
    if (!frame) return null;
    return {
      title: frame.method,
      category: "Main-thread frame",
      description:
        "A frame represents this invocation's local/parameter view. Frames are ordered with the active invocation first. They are not a physical optimized stack layout.",
      facts: [
        { label: "Frame identity", value: frame.id },
        { label: "Receiver", value: frame.receiverId ?? "Static invocation" },
        ...frame.locals.map((binding) => ({
          label: `${binding.type} ${binding.name}`,
          value: displayValue(binding.value),
        })),
      ],
    };
  }
  const binding = findBinding(state, selection.owner, selection.name);
  if (!binding) return null;
  const owner = selection.owner;
  const ownerName =
    owner.kind === "local"
      ? (state.frames.find((frame) => frame.id === owner.frameId)?.method ??
        owner.frameId)
      : owner.kind === "field"
        ? owner.objectId
        : (state.className ?? "Class");
  const category =
    owner.kind === "local"
      ? "Local / parameter binding"
      : owner.kind === "field"
        ? "Instance field"
        : "Static field";
  const value = binding.value;
  const description =
    value.kind === "reference"
      ? `This binding holds a reference to ${value.objectId}; it is not another heap object. Multiple bindings can refer to that same identity.`
      : value.kind === "null"
        ? "null refers to no object. No reference edge is drawn for this binding."
        : value.kind === "string"
          ? "String content is shown inline for this learning model. String objects and interning are not modeled."
          : value.kind === "unavailable"
            ? "This input is deliberately not modeled. No heap object or memory address is invented for it."
            : "This binding holds a supported primitive value in the recorded logical state.";
  return {
    title: `${ownerName}.${binding.name}`,
    category,
    description:
      description +
      (owner.kind === "static"
        ? " Static state is shared through its declaring class; this view is not a physical memory segment."
        : ""),
    facts: [
      { label: "Declared type", value: binding.type },
      { label: "Recorded value", value: displayValue(value) },
      { label: "Owner", value: ownerName },
      ...(value.kind === "reference"
        ? [{ label: "Target identity", value: value.objectId }]
        : []),
    ],
  };
}
