import { useState } from "react";
import type { MemoryTab } from "@/features/memory/domain/preview";
import {
  EXAMPLE_PROGRAMS,
  type ExampleProgram,
} from "@/features/examples/application/example-programs";
import type { MemorySelection } from "@/features/memory/domain/runtime-selection";

export function useWorkspace() {
  const [example, setExample] = useState(EXAMPLE_PROGRAMS[0]);
  const [source, setSource] = useState(example.source);
  const [activeTab, setActiveTab] = useState<MemoryTab>("heap");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showSamples, setShowSamples] = useState(true);
  const [runtimeSelection, selectRuntimeItem] =
    useState<MemorySelection | null>(null);

  function selectTab(tab: MemoryTab) {
    setActiveTab(tab);
    setSelectedId(null);
  }

  function toggleSamples() {
    setShowSamples((visible) => !visible);
    setSelectedId(null);
  }

  function resetPreview() {
    setActiveTab("heap");
    setSelectedId(null);
    setShowSamples(true);
    selectRuntimeItem(null);
  }

  function loadExample(next: ExampleProgram) {
    setExample(next);
    setSource(next.source);
    resetPreview();
  }

  return {
    source,
    example,
    loadExample,
    setSource,
    activeTab,
    selectTab,
    selectedId,
    setSelectedId,
    showSamples,
    toggleSamples,
    resetPreview,
    isEdited: source !== example.source,
    runtimeSelection,
    selectRuntimeItem,
  };
}
