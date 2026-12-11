import type { ExecutionController } from "@/features/execution/application/use-execution";

export function RunStatus({ execution }: { execution: ExecutionController }) {
  if (execution.running)
    return (
      <div className="run-status" role="status">
        Recording a bounded educational simulation…
      </div>
    );
  if (!execution.result) return null;
  return (
    <div
      className={`run-status${execution.stale ? " run-stale" : ""}`}
      role="status"
    >
      {execution.stale
        ? "Source changed. These recorded states belong to an earlier source version. Run again to refresh; playback is paused."
        : execution.result.status === "blocked"
          ? "Simulation blocked. No runtime states were generated. See run diagnostics below the editor."
          : execution.result.status === "error"
            ? "Simulation stopped with a diagnostic. The timeline contains only the recorded prefix; this run is incomplete."
            : `Recorded ${execution.total} simulation steps. Select a step to explore its state.`}
    </div>
  );
}
