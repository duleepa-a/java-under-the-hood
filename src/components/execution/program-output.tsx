import { useState } from "react";
import { Terminal, ChevronDown, ChevronUp, Info } from "lucide-react";

export function ProgramOutput({ emptySource }: { emptySource: boolean }) {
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
            <p>No program output. Execution is not connected.</p>
          </div>
          <div className="output-row">
            <span className="output-channel diagnostic">INFO</span>
            <p>
              <Info size={12} />
              {emptySource
                ? "Your editor is empty. Restore the example to get started."
                : "Frontend preview ready. Source analysis and execution are planned."}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
