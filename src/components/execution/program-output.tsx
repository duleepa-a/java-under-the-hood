import { useState } from "react";
import { Terminal, ChevronDown, ChevronUp } from "lucide-react";
import type { LiveSourceAnalysis } from "@/features/source-analysis/application/use-source-analysis";
import { SourceDiagnostics } from "@/components/source-analysis/source-diagnostics";
import type { ExecutionController } from "@/features/execution/application/use-execution";
import type { SimulationResult } from "@/features/execution/domain/execution";
import { RunDiagnostics } from "./run-diagnostics";

export function ProgramOutput({
  analysis,
  execution,
}: {
  analysis: LiveSourceAnalysis;
  execution: ExecutionController;
}) {
  // A new result opens output again, so a previously collapsed panel cannot hide a failed run.
  const [collapsedFor, setCollapsedFor] = useState<
    SimulationResult | null | undefined
  >(undefined);
  const expanded = collapsedFor !== execution.result;
  return (
    <section className="output-panel" aria-labelledby="output-heading">
      <div className="panel-heading">
        <h2 id="output-heading">
          <Terminal size={15} />
          Output & diagnostics
        </h2>
        <button
          className="icon-button"
          onClick={() =>
            setCollapsedFor(expanded ? execution.result : undefined)
          }
          aria-expanded={expanded}
          aria-controls="output-content"
          aria-label={expanded ? "Collapse output" : "Expand output"}
        >
          {expanded ? <ChevronDown size={15} /> : <ChevronUp size={15} />}
        </button>
      </div>
      {expanded && (
        <div id="output-content" className="output-content">
          <div className="output-row">
            <span className="output-channel">OUTPUT</span>
            {execution.step?.state.output.length ? (
              <pre aria-label="Simulated program output">
                {execution.step.state.output.join("\n") + "\n"}
              </pre>
            ) : (
              <p>
                No program output at this step.{" "}
                {execution.result
                  ? "Select a recorded step to inspect its output."
                  : "Run a supported example to record a simulation."}
              </p>
            )}
          </div>
          <div className="output-row">
            <span className="output-channel diagnostic">SOURCE</span>
            <SourceDiagnostics analysis={analysis} />
          </div>
          {execution.result && (
            <div className="output-row">
              <span className="output-channel diagnostic">RUN</span>
              {execution.result.diagnostics.length ? (
                <RunDiagnostics diagnostics={execution.result.diagnostics} />
              ) : (
                <p>
                  Simulation recorded. Output above belongs to the selected
                  step.
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
