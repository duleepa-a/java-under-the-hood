import type { SourceLocation } from "@/features/source-analysis/domain/source-analysis";
import type { ExecutionDiagnostic } from "./execution";

export class SimulationFault extends Error {
  constructor(
    public readonly kind: ExecutionDiagnostic["kind"],
    message: string,
    public readonly location: SourceLocation | null,
  ) {
    super(message);
  }
  toDiagnostic(): ExecutionDiagnostic {
    return { kind: this.kind, message: this.message, location: this.location };
  }
}
