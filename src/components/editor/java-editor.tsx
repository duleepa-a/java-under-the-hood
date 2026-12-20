"use client";

import Editor, { loader } from "@monaco-editor/react";
import { useEffect, useRef, useState } from "react";
import type { editor } from "monaco-editor";
import { PlainTextEditor } from "./plain-text-editor";

// Serve the installed Monaco assets locally, including its worker, without a CDN dependency.
loader.config({ paths: { vs: "/monaco/vs" } });

type JavaEditorProps = {
  source: string;
  onChange: (source: string) => void;
  highlightedLine: number | null;
};

export function JavaEditor({
  source,
  onChange,
  highlightedLine,
}: JavaEditorProps) {
  const [editorStatus, setEditorStatus] = useState<
    "loading" | "ready" | "fallback"
  >("loading");
  const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null);
  const decorations = useRef<editor.IEditorDecorationsCollection | null>(null);
  const immediateScroll = useRef<editor.ScrollType | undefined>(undefined);

  useEffect(() => {
    if (editorStatus !== "ready" || !editorRef.current || !decorations.current)
      return;
    const model = editorRef.current.getModel();
    if (
      highlightedLine === null ||
      !model ||
      highlightedLine > model.getLineCount()
    ) {
      decorations.current.clear();
      return;
    }
    decorations.current.set([
      {
        range: {
          startLineNumber: highlightedLine,
          startColumn: 1,
          endLineNumber: highlightedLine,
          endColumn: 1,
        },
        options: {
          isWholeLine: true,
          className: "execution-source-line",
          linesDecorationsClassName: "execution-source-gutter",
        },
      },
    ]);
    // Immediate reveal respects reduced-motion preferences and never moves keyboard focus.
    editorRef.current.revealLineInCenterIfOutsideViewport(
      highlightedLine,
      immediateScroll.current,
    );
  }, [highlightedLine, editorStatus]);
  if (editorStatus === "fallback") {
    return (
      <PlainTextEditor
        source={source}
        onChange={onChange}
        highlightedLine={highlightedLine}
      />
    );
  }

  return (
    <div
      className="monaco-container"
      aria-label="Java source editor"
      data-execution-line={highlightedLine ?? undefined}
    >
      <Editor
        height="100%"
        language="java"
        theme="java-under-hood"
        value={source}
        onChange={(value) => onChange(value ?? "")}
        loading={
          <div className="editor-loading" role="status">
            <span className="loading-dot" />
            Loading Java editor…
            <button
              className="text-link"
              onClick={() => setEditorStatus("fallback")}
            >
              Use plain text instead
            </button>
          </div>
        }
        beforeMount={(monaco) =>
          monaco.editor.defineTheme("java-under-hood", {
            base: "vs",
            inherit: true,
            rules: [
              { token: "keyword", foreground: "67408C" },
              { token: "string", foreground: "23573E" },
              { token: "comment", foreground: "625E55" },
            ],
            colors: {
              "editor.background": "#fffef9",
              "editor.foreground": "#292722",
              "editorLineNumber.foreground": "#625e55",
              "editorLineNumber.activeForeground": "#292722",
              "editor.lineHighlightBackground": "#f5f2e9",
              "editor.selectionBackground": "#c4dafa",
            },
          })
        }
        onMount={(instance, monaco) => {
          editorRef.current = instance;
          decorations.current = instance.createDecorationsCollection();
          immediateScroll.current = monaco.editor.ScrollType.Immediate;
          setEditorStatus("ready");
        }}
        options={{
          ariaLabel: "Java source code",
          // Use the established textarea input path; touch devices can use plain-text mode.
          editContext: false,
          automaticLayout: true,
          minimap: { enabled: false },
          fontSize: 13,
          lineHeight: 25,
          fontFamily: "Consolas, 'Liberation Mono', monospace",
          padding: { top: 22, bottom: 22 },
          scrollBeyondLastLine: false,
          wordWrap: "on",
          tabSize: 4,
          renderLineHighlight: "line",
          folding: false,
          lineNumbersMinChars: 3,
          glyphMargin: false,
          overviewRulerLanes: 0,
          contextmenu: false,
          accessibilitySupport: "on",
          quickSuggestions: false,
          suggestOnTriggerCharacters: false,
        }}
      />
    </div>
  );
}
