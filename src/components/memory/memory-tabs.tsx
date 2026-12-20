import { useRef } from "react";
import { Boxes, Layers3, Database } from "lucide-react";
import { MEMORY_TABS } from "@/features/memory/application/sample-memory";
import type { MemoryTab } from "@/features/memory/domain/preview";

const TAB_ICONS = {
  heap: Boxes,
  all: Layers3,
  stack: Layers3,
  "class-data": Database,
};

export function MemoryTabs({
  activeTab,
  onSelect,
}: {
  activeTab: MemoryTab;
  onSelect: (tab: MemoryTab) => void;
}) {
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  return (
    <div className="memory-tabs" role="tablist" aria-label="Memory regions">
      {MEMORY_TABS.map((tab, index) => {
        const Icon = TAB_ICONS[tab.id];
        return (
          <button
            key={tab.id}
            ref={(element) => {
              buttons.current[index] = element;
            }}
            role="tab"
            id={`tab-${tab.id}`}
            aria-controls="memory-content"
            aria-selected={activeTab === tab.id}
            tabIndex={activeTab === tab.id ? 0 : -1}
            onClick={() => onSelect(tab.id)}
            onKeyDown={(event) => {
              let nextIndex: number;
              if (event.key === "ArrowRight")
                nextIndex = (index + 1) % MEMORY_TABS.length;
              else if (event.key === "ArrowLeft")
                nextIndex =
                  (index + MEMORY_TABS.length - 1) % MEMORY_TABS.length;
              else if (event.key === "Home") nextIndex = 0;
              else if (event.key === "End") nextIndex = MEMORY_TABS.length - 1;
              else return;
              event.preventDefault();
              onSelect(MEMORY_TABS[nextIndex].id);
              buttons.current[nextIndex]?.focus();
            }}
          >
            <Icon size={15} />
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
