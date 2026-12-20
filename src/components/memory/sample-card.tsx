import { ChevronRight } from "lucide-react";
import type { PreviewItem } from "@/features/memory/domain/preview";

export function SampleCard({
  item,
  selected,
  onSelect,
}: {
  item: PreviewItem;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      className={`sample-card${selected ? " is-selected" : ""}`}
      onClick={onSelect}
      aria-pressed={selected}
      aria-label={`Inspect ${item.title} ${item.subtitle}`}
    >
      <span className="sample-card-heading">
        <span>
          <strong>{item.title}</strong>
          <span className="object-id">{item.subtitle}</span>
        </span>
        <span className="kind-badge">{item.kind}</span>
      </span>
      <span className="sample-fields">
        {!item.fields.length && <span>No instance fields declared.</span>}
        {item.fields.map((field) => (
          <span className="sample-field" key={field.name}>
            <span>
              <span className="field-type">{field.type}</span>
              <code>{field.name}</code>
            </span>
            <code className="field-value">{field.value}</code>
          </span>
        ))}
      </span>
      <span className="sample-card-footer">
        Inspect declaration <ChevronRight size={13} />
      </span>
    </button>
  );
}
