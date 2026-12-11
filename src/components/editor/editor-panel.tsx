import dynamic from "next/dynamic";
import { useState } from "react";
import { PlainTextEditor } from "./plain-text-editor";
import { Code2, FileCode2, RotateCcw } from "lucide-react";
import { STARTER_SOURCE } from "@/lib/constants/starter-source";

const JavaEditor = dynamic(
  () => import("./java-editor").then((module) => module.JavaEditor),
  {
    ssr: false,
    loading: () => (
      <div className="editor-loading" role="status">
        Preparing editor…
      </div>
    ),
  },
);

type EditorPanelProps = {
  source: string;
  onChange: (source: string) => void;
  isEdited: boolean;
  highlightedLine: number | null;
};

export function EditorPanel({
  source,
  onChange,
  isEdited,
  highlightedLine,
}: EditorPanelProps) {
  const [plainText, setPlainText] = useState(false);
  return (
    <section className="editor-panel" aria-labelledby="editor-heading">
      <div className="panel-heading">
        <h2 id="editor-heading">
          <Code2 size={16} />
          Source editor
        </h2>
        <button
          className="subtle-button"
          aria-pressed={plainText}
          onClick={() => setPlainText((enabled) => !enabled)}
          title="Plain text is recommended for touch devices"
        >
          {plainText ? "Use Monaco editor" : "Use plain-text editor"}
        </button>
      </div>
      <div className="file-bar">
        <span className="file-tab">
          <FileCode2 size={15} />
          <span>Student.java</span>
          {isEdited && <span className="edited-dot" aria-label="Modified" />}
        </span>
        <button
          className="subtle-button"
          disabled={!isEdited}
          onClick={() => onChange(STARTER_SOURCE)}
          title="Replace editor content with the starter example"
        >
          <RotateCcw size={13} />
          Restore example
        </button>
      </div>
      {plainText ? (
        <PlainTextEditor
          source={source}
          onChange={onChange}
          highlightedLine={highlightedLine}
        />
      ) : (
        <JavaEditor
          source={source}
          onChange={onChange}
          highlightedLine={highlightedLine}
        />
      )}
      <div className="editor-status">
        <span>
          {source.trim()
            ? `${source.split("\n").length} lines`
            : "Empty source"}{" "}
          <span className="separator">·</span> UTF-8
        </span>
        <span>
          Java <span className="separator">·</span>{" "}
          {highlightedLine
            ? `Recorded line ${highlightedLine}`
            : "Editable source"}
        </span>
      </div>
    </section>
  );
}
