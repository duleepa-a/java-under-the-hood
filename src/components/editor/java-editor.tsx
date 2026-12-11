"use client";

import Editor, { loader } from "@monaco-editor/react";
import { useState } from "react";

// Serve the installed Monaco assets locally, including its worker, without a CDN dependency.
loader.config({ paths: { vs: "/monaco/vs" } });

type JavaEditorProps = { source: string; onChange: (source: string) => void };

export function JavaEditor({ source, onChange }: JavaEditorProps) {
  const [editorStatus, setEditorStatus] = useState<
    "loading" | "ready" | "fallback"
  >("loading");
  if (editorStatus === "fallback") {
    return (
      <div className="editor-fallback">
        <p>Plain-text editor · syntax highlighting unavailable</p>
        <textarea
          aria-label="Java source code"
          spellCheck={false}
          value={source}
          onChange={(event) => onChange(event.target.value)}
        />
      </div>
    );
  }

  return (
    <div className="monaco-container" aria-label="Java source editor">
      <Editor
        height="100%"
        language="java"
        theme="jvm-lens"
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
          monaco.editor.defineTheme("jvm-lens", {
            base: "vs-dark",
            inherit: true,
            rules: [
              { token: "keyword", foreground: "BDACF5" },
              { token: "string", foreground: "94CEAC" },
              { token: "comment", foreground: "7E899D" },
            ],
            colors: {
              "editor.background": "#10141c",
              "editor.foreground": "#d4dcea",
              "editorLineNumber.foreground": "#626e83",
              "editorLineNumber.activeForeground": "#b6c5db",
              "editor.lineHighlightBackground": "#171d28",
              "editor.selectionBackground": "#2b3c5b",
            },
          })
        }
        onMount={() => setEditorStatus("ready")}
        options={{
          ariaLabel: "Java source code",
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
