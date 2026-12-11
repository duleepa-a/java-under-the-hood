import { Play, RotateCcw, SkipBack, SkipForward, Pause } from "lucide-react";
import type { ExecutionController } from "@/features/execution/application/use-execution";

export function RunActions({
  execution,
  onRun,
  onReset,
  emptySource,
}: {
  execution: ExecutionController;
  onRun: () => void;
  onReset: () => void;
  emptySource: boolean;
}) {
  return (
    <div className="run-actions">
      <button
        className="secondary-button"
        onClick={onReset}
        title="Clear the recorded simulation and restore the preview; preserve your source"
      >
        <RotateCcw size={14} />
        Reset
      </button>
      <button
        className="primary-button"
        disabled={emptySource || execution.running}
        onClick={onRun}
        aria-describedby="simulation-scope"
      >
        <Play size={14} fill="currentColor" />
        {execution.running ? "Recording…" : "Run"}
      </button>
    </div>
  );
}

export function ExecutionToolbar({
  execution,
}: {
  execution: ExecutionController;
}) {
  return (
    <>
      <section className="execution-toolbar" aria-label="Execution timeline">
        <div className="timeline-controls">
          <button
            className="icon-button"
            disabled={!execution.canBack}
            aria-label="Step back"
            onClick={() => execution.seek(execution.index - 1)}
          >
            <SkipBack size={17} />
          </button>
          <button
            className="play-button"
            disabled={!execution.canForward || execution.stale}
            aria-label={execution.playing ? "Pause" : "Play"}
            onClick={execution.togglePlay}
          >
            {execution.playing ? (
              <Pause size={15} />
            ) : (
              <Play size={15} fill="currentColor" />
            )}
          </button>
          <button
            className="icon-button"
            disabled={!execution.canForward}
            aria-label="Step forward"
            onClick={() => execution.seek(execution.index + 1)}
          >
            <SkipForward size={17} />
          </button>
          <span className="timeline-step">
            Step{" "}
            <strong>
              {execution.result?.steps.length ? execution.index : "—"}
            </strong>{" "}
            / {execution.total || "—"}
          </span>
        </div>
        <div className="timeline-message">
          <input
            className="timeline-scrubber"
            aria-label="Recorded step"
            type="range"
            min={0}
            max={execution.total || 1}
            value={execution.index}
            disabled={!execution.total || execution.running}
            onChange={(event) => execution.seek(Number(event.target.value))}
          />
          <span>
            {execution.result?.steps.length
              ? `${execution.result.status === "complete" ? "Recorded run" : "Incomplete run"}${execution.stale ? " · earlier source" : ""}`
              : "No execution recorded"}
          </span>
        </div>
        <label className="playback-speed">
          Playback
          <select
            aria-label="Playback speed"
            value={execution.speed}
            disabled={!execution.total || execution.running || execution.stale}
            onChange={(event) => execution.setSpeed(Number(event.target.value))}
          >
            <option value="0.5">0.5×</option>
            <option value="1">1×</option>
            <option value="2">2×</option>
          </select>
        </label>
      </section>
      {execution.step && (
        <div className="execution-explanation" role="status">
          <span>
            {execution.step.event
              ? `Line ${execution.step.event.location.line}`
              : "Initial state"}
          </span>
          <p>
            {execution.step.event?.description ??
              "Before class preparation: no objects, frames, or initialized class state."}
          </p>
        </div>
      )}
    </>
  );
}
