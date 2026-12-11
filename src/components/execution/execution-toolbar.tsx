import { Play, RotateCcw, SkipBack, SkipForward, Pause } from "lucide-react";

export function RunActions({ onReset }: { onReset: () => void }) {
  return (
    <div className="run-actions">
      <button
        className="secondary-button"
        onClick={onReset}
        title="Reset sample visibility, memory tab, and selection; keep your source"
      >
        <RotateCcw size={14} />
        Reset preview
      </button>
      <button
        className="primary-button"
        disabled
        aria-describedby="execution-unavailable"
      >
        <Play size={14} fill="currentColor" />
        Run<span className="planned-label">Planned</span>
      </button>
    </div>
  );
}

export function ExecutionToolbar() {
  return (
    <section className="execution-toolbar" aria-label="Execution timeline">
      <div className="timeline-controls">
        <button
          className="icon-button"
          disabled
          aria-label="Step back (planned)"
          title="No execution timeline"
        >
          <SkipBack size={17} />
        </button>
        <button
          className="play-button"
          disabled
          aria-label="Play or pause (planned)"
          title="Playback requires a recorded execution"
        >
          <Play size={15} fill="currentColor" />
          <Pause size={12} />
        </button>
        <button
          className="icon-button"
          disabled
          aria-label="Step forward (planned)"
          title="No execution timeline"
        >
          <SkipForward size={17} />
        </button>
        <span className="timeline-step">
          Step <strong>—</strong> / —
        </span>
      </div>
      <div className="timeline-message">
        <span className="timeline-track" />
        <span>No execution recorded</span>
      </div>
      <label className="playback-speed">
        Playback
        <select disabled aria-label="Playback speed (planned)" defaultValue="1">
          <option value="1">1×</option>
        </select>
      </label>
    </section>
  );
}
