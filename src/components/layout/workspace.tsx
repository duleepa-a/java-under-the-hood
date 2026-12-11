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

export function Workspace() {
  const workspace = useWorkspace();
  const analysis = useSourceAnalysis(workspace.source);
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
              <span>01 / Objects & static fields</span>
            </div>
            <h1>
              Java, made visible<span>.</span>
            </h1>
            <p>Write code. Explore the concepts. Connect the dots.</p>
          </div>
          <RunActions onReset={workspace.resetPreview} />
        </div>
        <div className="preview-banner">
          <FlaskConical size={16} />
          <p id="execution-unavailable">
            <strong>Live source analysis</strong>
            <span className="separator">/</span>Class Data follows your code.
            Heap and Stack are samples. Execution arrives in Phase 3.
          </p>
          <span className="phase-badge">PHASE 02</span>
        </div>
        <div className="workspace-panels">
          <div className="source-column">
            <EditorPanel
              source={workspace.source}
              onChange={workspace.setSource}
              isEdited={workspace.isEdited}
            />
            <ProgramOutput analysis={analysis} />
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
          />
        </div>
        <ExecutionToolbar />
        <footer id="about" className="workspace-footer">
          <span>
            <span className="status-dot" />
            Educational logical model<span className="footer-divider">/</span>No
            Java runtime connected
          </span>
          <p>Live declarations + sample memory · Not physical JVM memory</p>
        </footer>
      </main>
    </>
  );
}
