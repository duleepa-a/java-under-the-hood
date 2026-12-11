export function MemoryLegend() {
  return (
    <div className="memory-legend runtime-legend" aria-label="Memory legend">
      <span>
        <i className="legend-heap" />
        Heap · object identities
      </span>
      <span>
        <i className="legend-stack" />
        Stack · invocation bindings
      </span>
      <span>
        <i className="legend-class" />
        Class · shared static state
      </span>
      <span className="legend-reference">→ Object reference</span>
      <span>
        <b className="legend-change" />
        Labelled change · selected event
      </span>
    </div>
  );
}
