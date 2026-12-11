"use client";

import { ArrowRight, FlaskConical } from "lucide-react";
import { AppHeader } from "./app-header";
import { EditorPanel } from "@/components/editor/editor-panel";
import { MemoryPanel } from "@/components/memory/memory-panel";
import {
  ExecutionToolbar,
  RunActions,
} from "@/components/execution/execution-toolbar";
import { ProgramOutput } from "@/components/execution/program-output";
import { useWorkspace } from "@/features/workspace/application/use-workspace";
import { useSourceAnalysis } from "@/features/source-analysis/application/use-source-analysis";
import { useExecution } from "@/features/execution/application/use-execution";
import { RunStatus } from "@/components/execution/run-status";
import type { MemorySelection } from "@/features/memory/domain/runtime-selection";
import { ExamplePicker } from "@/components/examples/example-picker";
import type { ExampleProgram } from "@/features/examples/application/example-programs";

export function Workspace() {
  const workspace = useWorkspace();
  const analysis = useSourceAnalysis(workspace.source);
  const execution = useExecution(workspace.source);

  function changeSource(source: string) {
    execution.pause();
    workspace.setSource(source);
  }
  function reset() {
    execution.reset();
    workspace.resetPreview();
  }
  function run() {
    workspace.setSelectedId(null);
    workspace.selectRuntimeItem(null);
    void execution.run();
  }
  function loadExample(example: ExampleProgram) {
    execution.reset();
    workspace.loadExample(example);
  }
  function inspect(selection: MemorySelection | null) {
    execution.pause();
    workspace.selectRuntimeItem(selection);
  }
  const highlightedLine = execution.stale
    ? null
    : (execution.step?.event?.location.line ?? null);
  return (
    <>
      <a className="skip-link" href="#workspace">
        Skip to workspace
      </a>
      <AppHeader />
      <main id="workspace" tabIndex={-1}>
        <div className="workspace-heading">
          <div>
            <div className="workspace-breadcrumb">
              LEARNING WORKSPACE <ArrowRight size={12} />
              <span>Loaded / {workspace.example.title}</span>
            </div>
            <h1>
              Java, made visible<span>.</span>
            </h1>
            <p>Write code. Explore the concepts. Connect the dots.</p>
          </div>
          <RunActions
            execution={execution}
            onRun={run}
            onReset={reset}
            emptySource={!workspace.source.trim()}
          />
        </div>
        <div className="preview-banner">
          <FlaskConical size={16} />
          <p id="simulation-scope">
            <strong>Educational simulation</strong>
            <span className="separator">/</span>A limited Java subset, modeled
            in your browser. No Java runtime is connected.{" "}
            <a href="#simulation-help-content" className="text-link">
              Supported syntax
            </a>
          </p>
          <span className="phase-badge">PHASE 05</span>
        </div>
        <RunStatus execution={execution} />
        <ExamplePicker
          current={workspace.example}
          isEdited={workspace.isEdited}
          onLoad={loadExample}
        />
        <div className="workspace-panels">
          <div className="source-column">
            <EditorPanel
              source={workspace.source}
              onChange={changeSource}
              isEdited={workspace.isEdited}
              highlightedLine={highlightedLine}
              fileName={workspace.example.fileName}
              onRestore={() => changeSource(workspace.example.source)}
            />
            <ProgramOutput analysis={analysis} execution={execution} />
          </div>
          <MemoryPanel
            activeTab={workspace.activeTab}
            onTabSelect={workspace.selectTab}
            selectedId={workspace.selectedId}
            onSelect={workspace.setSelectedId}
            showSamples={workspace.showSamples}
            onToggleSamples={workspace.toggleSamples}
            isEdited={workspace.isEdited}
            analysis={analysis}
            execution={execution}
            interaction={{
              selection: workspace.runtimeSelection,
              onSelect: inspect,
              event: execution.step?.event ?? null,
              step: execution.index,
            }}
          />
        </div>
        <ExecutionToolbar execution={execution} />
        <details id="simulation-help" className="simulation-help">
          <summary>Supported simulation subset</summary>
          <p id="simulation-help-content" tabIndex={-1}>
            One ordinary class with public static void main(String[] args).
            Values: int (decimal literals), boolean, String, same-class
            references and null. Literal field initializers, initialized locals,
            direct assignments, one constructor, uniquely named void methods
            with simple arguments, and System.out.println of supported values.
            No arithmetic, branching, loops, arrays beyond the opaque main
            argument, inheritance, libraries, overloads, or non-void methods.
            Strings are shown inline; their object identities and interning are
            not modeled. Source limit: 50,000 characters. Recording limits: 600
            states, 64 objects, 16 frames, and 20,000 output characters. Invalid
            or unsupported programs are blocked; failed runs are labelled
            incomplete.
          </p>
        </details>
        <footer id="about" className="workspace-footer">
          <span>
            <span className="status-dot" />
            Educational logical model<span className="footer-divider">/</span>No
            Java runtime connected
          </span>
          <p>
            Live declarations + educational simulation · Not physical JVM memory
          </p>
        </footer>
      </main>
    </>
  );
}
