import type { ExecutionEvent } from "@/features/execution/domain/execution";
import type { MemorySelection } from "@/features/memory/domain/runtime-selection";

export type RuntimeInteraction = {
  selection: MemorySelection | null;
  onSelect: (selection: MemorySelection | null) => void;
  event: ExecutionEvent | null;
  step: number;
};
