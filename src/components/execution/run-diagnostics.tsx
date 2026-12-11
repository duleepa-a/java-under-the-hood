import type { ExecutionDiagnostic } from "@/features/execution/domain/execution";

const RECOVERY: Record<ExecutionDiagnostic["kind"], string> = {
  invalid:
    "Check the source diagnostics, or load a supported example to start again.",
  unsupported:
    "Choose an example marked Supported, or review Supported syntax below the timeline.",
  runtime:
    "Step back through the recorded prefix to inspect the bindings before this operation, then edit and Run again.",
  limit:
    "Use fewer objects, statements, calls, or output lines, then Run again. The current recording contains only the valid prefix, if any.",
};

export function RunDiagnostics({
  diagnostics,
}: {
  diagnostics: readonly ExecutionDiagnostic[];
}) {
  return (
    <div>
      <ul className="source-diagnostics" aria-label="Run diagnostics">
        {diagnostics.map((diagnostic, index) => (
          <li key={index} className="diagnostic-error">
            <span className="diagnostic-severity">{diagnostic.kind}</span>
            <div>
              {diagnostic.location
                ? `Line ${diagnostic.location.line}, column ${diagnostic.location.column}: `
                : ""}
              {diagnostic.message}
              <p className="diagnostic-recovery">{RECOVERY[diagnostic.kind]}</p>
            </div>
          </li>
        ))}
      </ul>
      <a className="text-link" href="#simulation-help-content">
        Review supported syntax and limits
      </a>
    </div>
  );
}
