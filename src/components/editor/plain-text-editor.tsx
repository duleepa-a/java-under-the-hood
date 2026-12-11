export function PlainTextEditor({
  source,
  onChange,
  highlightedLine = null,
}: {
  source: string;
  onChange: (source: string) => void;
  highlightedLine?: number | null;
}) {
  return (
    <div className="editor-fallback">
      <p>Plain-text editor · Java highlighting is available in Monaco mode</p>
      <textarea
        aria-label="Java source code"
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        value={source}
        onChange={(event) => onChange(event.target.value)}
      />
      {highlightedLine !== null && (
        <div
          className="plain-source-highlight"
          role="region"
          data-execution-line={highlightedLine}
          aria-label="Selected recorded source line"
        >
          <span>Recorded line {highlightedLine}</span>
          <pre>
            <mark>{source.split("\n")[highlightedLine - 1] ?? ""}</mark>
          </pre>
        </div>
      )}
    </div>
  );
}
