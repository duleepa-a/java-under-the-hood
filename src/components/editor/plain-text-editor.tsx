export function PlainTextEditor({
  source,
  onChange,
}: {
  source: string;
  onChange: (source: string) => void;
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
    </div>
  );
}
