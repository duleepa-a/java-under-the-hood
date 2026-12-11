import type { SourceLocation } from "@/features/source-analysis/domain/source-analysis";

export type RuntimeValue =
  | { kind: "int"; value: number }
  | { kind: "boolean"; value: boolean }
  | { kind: "string"; value: string }
  | { kind: "reference"; objectId: string }
  | { kind: "null" }
  | { kind: "unavailable"; description: string };

export type Binding = { name: string; type: string; value: RuntimeValue };
export type HeapObject = {
  id: string;
  className: string;
  fields: readonly Binding[];
};
export type StackFrame = {
  id: string;
  method: string;
  receiverId: string | null;
  locals: readonly Binding[];
};
export type MemoryState = {
  className: string | null;
  staticFields: readonly Binding[];
  heap: readonly HeapObject[];
  frames: readonly StackFrame[];
  output: readonly string[];
};

type EventData =
  | { type: "CLASS_PREPARED"; className: string; fields: readonly Binding[] }
  | { type: "OBJECT_ALLOCATED"; object: HeapObject }
  | { type: "METHOD_ENTERED"; frame: StackFrame }
  | { type: "METHOD_RETURNED"; frameId: string }
  | { type: "LOCAL_ASSIGNED"; frameId: string; binding: Binding }
  | { type: "FIELD_ASSIGNED"; objectId: string; binding: Binding }
  | { type: "STATIC_ASSIGNED"; binding: Binding }
  | { type: "OUTPUT_WRITTEN"; text: string };

export type ExecutionEvent = EventData & {
  location: SourceLocation;
  description: string;
};
export type ExecutionStep = {
  event: ExecutionEvent | null;
  state: MemoryState;
};
export type ExecutionDiagnostic = {
  kind: "unsupported" | "runtime" | "invalid" | "limit";
  message: string;
  location: SourceLocation | null;
};
export type SimulationResult = {
  status: "complete" | "blocked" | "error";
  steps: readonly ExecutionStep[];
  diagnostics: readonly ExecutionDiagnostic[];
};
export type ExecutionAdapter = {
  simulate: (source: string) => Promise<SimulationResult>;
};

export const EMPTY_MEMORY: MemoryState = {
  className: null,
  staticFields: [],
  heap: [],
  frames: [],
  output: [],
};

export function displayValue(value: RuntimeValue): string {
  switch (value.kind) {
    case "string":
      return JSON.stringify(value.value);
    case "reference":
      return `→ ${value.objectId}`;
    case "null":
      return "null";
    case "unavailable":
      return value.description;
    default:
      return String(value.value);
  }
}
