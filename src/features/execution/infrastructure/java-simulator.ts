import type { ExecutionAdapter, SimulationResult } from "../domain/execution";
import { SimulationFault } from "../domain/simulation-fault";
import { readProgram } from "./program-reader";
import { SimulationEngine } from "./simulation-engine";

export const javaSimulator: ExecutionAdapter = {
  async simulate(source): Promise<SimulationResult> {
    let engine: SimulationEngine | null = null;
    try {
      const program = readProgram(source);
      engine = new SimulationEngine(program);
      engine.run();
      return { status: "complete", steps: engine.steps, diagnostics: [] };
    } catch (error: unknown) {
      const diagnostic =
        error instanceof SimulationFault
          ? error.toDiagnostic()
          : {
              kind: "invalid" as const,
              message:
                "The simulator could not process this program. Use a smaller supported example.",
              location: null,
            };
      const steps = engine?.steps ?? [];
      const hasRecordedEvents = steps.length > 1;
      return {
        status: hasRecordedEvents ? "error" : "blocked",
        steps: hasRecordedEvents ? steps : [],
        diagnostics: [diagnostic],
      };
    }
  },
};
