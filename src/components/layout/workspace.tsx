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

export function Workspace() {
  const workspace = useWorkspace();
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
            <strong>Frontend preview</strong>
            <span className="separator">/</span>Explore the editor and sample
            memory views. Run and playback arrive with the simulator in Phase 3.
          </p>
          <span className="phase-badge">PHASE 01</span>
        </div>
        <div className="workspace-panels">
          <div className="source-column">
            <EditorPanel
              source={workspace.source}
              onChange={workspace.setSource}
              isEdited={workspace.isEdited}
            />
            <ProgramOutput emptySource={!workspace.source.trim()} />
          </div>
          <MemoryPanel
            activeTab={workspace.activeTab}
            onTabSelect={workspace.selectTab}
            selectedId={workspace.selectedId}
            onSelect={workspace.setSelectedId}
            showSamples={workspace.showSamples}
            onToggleSamples={workspace.toggleSamples}
            isEdited={workspace.isEdited}
          />
        </div>
        <ExecutionToolbar />
        <footer id="about" className="workspace-footer">
          <span>
            <span className="status-dot" />
            Educational logical model<span className="footer-divider">/</span>No
            Java runtime connected
          </span>
          <p>Sample data · Not physical JVM memory</p>
        </footer>
      </main>
    </>
  );
}
