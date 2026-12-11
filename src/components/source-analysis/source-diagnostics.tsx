import type { LiveSourceAnalysis } from "@/features/source-analysis/application/use-source-analysis";

export function SourceDiagnostics({
  analysis,
}: {
  analysis: LiveSourceAnalysis;
}) {
  if (analysis.pending)
    return (
      <p className="source-diagnostics-status" role="status">
        Analyzing current source…
      </p>
    );
  const result = analysis.result;
  if (!result) return null;
  if (!result.diagnostics.length)
    return (
      <p className="source-diagnostics-status">
        {result.status === "empty"
          ? "Your editor is empty. Restore the example to get started."
          : "Declarations analyzed. This is not a Java compiler or a check of program behavior."}
      </p>
    );
  return (
    <ul className="source-diagnostics" aria-label="Source diagnostics">
      {result.diagnostics.map((diagnostic, index) => (
        <li
          key={`${diagnostic.code}:${index}`}
          className={`diagnostic-${diagnostic.severity}`}
        >
          <span className="diagnostic-severity">{diagnostic.severity}</span>
          <div>
            {diagnostic.location && (
              <span className="diagnostic-location">
                Line {diagnostic.location.line}, column{" "}
                {diagnostic.location.column} ·{" "}
              </span>
            )}
            {diagnostic.message}
          </div>
        </li>
      ))}
    </ul>
  );
}
