import { useState } from "react";
import { Terminal, ChevronDown, ChevronUp } from "lucide-react";
import type { LiveSourceAnalysis } from "@/features/source-analysis/application/use-source-analysis";
import { SourceDiagnostics } from "@/components/source-analysis/source-diagnostics";
import type { ExecutionController } from "@/features/execution/application/use-execution";

export function ProgramOutput({
  analysis,
  execution,
}: {
  analysis: LiveSourceAnalysis;
  execution: ExecutionController;
}) {
  const [expanded, setExpanded] = useState(true);
  return (
    <section className="output-panel" aria-labelledby="output-heading">
      <div className="panel-heading">
        <h2 id="output-heading">
          <Terminal size={15} />
          Output & diagnostics
        </h2>
        <button
          className="icon-button"
          onClick={() => setExpanded(!expanded)}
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
                <ul className="source-diagnostics" aria-label="Run diagnostics">
                  {execution.result.diagnostics.map((diagnostic, index) => (
                    <li key={index} className="diagnostic-error">
                      <span className="diagnostic-severity">
                        {diagnostic.kind}
                      </span>
                      <div>
                        {diagnostic.location
                          ? `Line ${diagnostic.location.line}, column ${diagnostic.location.column}: `
                          : ""}
                        {diagnostic.message}
                      </div>
                    </li>
                  ))}
                </ul>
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
