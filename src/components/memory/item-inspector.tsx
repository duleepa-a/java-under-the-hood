import { MousePointer2, X } from "lucide-react";
import type { PreviewItem } from "@/features/memory/domain/preview";

export function ItemInspector({
  item,
  onClose,
}: {
  item: PreviewItem | undefined;
  onClose: () => void;
}) {
  return (
    <aside className="item-inspector" aria-labelledby="inspector-heading">
      <div className="inspector-heading">
        <h3 id="inspector-heading">
          <MousePointer2 size={13} />
          Inspector
        </h3>
        {item ? (
          <button
            className="icon-button"
            onClick={onClose}
            aria-label="Clear selection"
          >
            <X size={14} />
          </button>
        ) : (
          <span className="eyebrow">NOTHING SELECTED</span>
        )}
      </div>
      <div aria-live="polite">
        {item ? (
          <>
            <div className="inspector-item">
              <strong>{item.title}</strong>
              <span>{item.subtitle} · Sample</span>
            </div>
            <p>{item.explanation}</p>
          </>
        ) : (
          <p>Select a sample object, frame, or class to explore its details.</p>
        )}
      </div>
    </aside>
  );
}
