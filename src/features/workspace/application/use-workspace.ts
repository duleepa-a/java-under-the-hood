import { useState } from "react";
import type { MemoryTab } from "@/features/memory/domain/preview";
import { STARTER_SOURCE } from "@/lib/constants/starter-source";

export function useWorkspace() {
  const [source, setSource] = useState(STARTER_SOURCE);
  const [activeTab, setActiveTab] = useState<MemoryTab>("heap");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showSamples, setShowSamples] = useState(true);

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
  }

  return {
    source,
    setSource,
    activeTab,
    selectTab,
    selectedId,
    setSelectedId,
    showSamples,
    toggleSamples,
    resetPreview,
    isEdited: source !== STARTER_SOURCE,
  };
}
