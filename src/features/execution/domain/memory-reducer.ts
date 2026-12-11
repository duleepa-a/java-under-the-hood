import type { Binding, ExecutionEvent, MemoryState } from "./execution";

function assign(
  bindings: readonly Binding[],
  binding: Binding,
): readonly Binding[] {
  return bindings.some((item) => item.name === binding.name)
    ? bindings.map((item) => (item.name === binding.name ? binding : item))
    : [...bindings, binding];
}

export function reduceMemory(
  state: MemoryState,
  event: ExecutionEvent,
): MemoryState {
  switch (event.type) {
    case "CLASS_PREPARED":
      return {
        ...state,
        className: event.className,
        staticFields: event.fields,
      };
    case "OBJECT_ALLOCATED":
      return { ...state, heap: [...state.heap, event.object] };
    case "METHOD_ENTERED":
      return { ...state, frames: [...state.frames, event.frame] };
    case "METHOD_RETURNED":
      return {
        ...state,
        frames: state.frames.filter((frame) => frame.id !== event.frameId),
      };
    case "LOCAL_ASSIGNED":
      return {
        ...state,
        frames: state.frames.map((frame) =>
          frame.id === event.frameId
            ? { ...frame, locals: assign(frame.locals, event.binding) }
            : frame,
        ),
      };
    case "FIELD_ASSIGNED":
      return {
        ...state,
        heap: state.heap.map((object) =>
          object.id === event.objectId
            ? { ...object, fields: assign(object.fields, event.binding) }
            : object,
        ),
      };
    case "STATIC_ASSIGNED":
      return {
        ...state,
        staticFields: assign(state.staticFields, event.binding),
      };
    case "OUTPUT_WRITTEN":
      return { ...state, output: [...state.output, event.text] };
  }
}
