import { Box, Eye, EyeOff } from "lucide-react";
import type { PreviewItem } from "@/features/memory/domain/preview";
import type { LiveSourceAnalysis } from "@/features/source-analysis/application/use-source-analysis";
import { ItemInspector } from "./item-inspector";
import { SampleCard } from "./sample-card";

export type PreviewControls = {
  visible: boolean;
  toggle: () => void;
  selectedId: string | null;
  select: (id: string | null) => void;
};

export function DeclarationCards({
  tab,
  analysis,
  controls,
}: {
  tab: "heap" | "stack";
  analysis: LiveSourceAnalysis;
  controls: PreviewControls;
}) {
  const heap = tab === "heap";
  const { pending, result } = analysis;
  const classes = pending ? [] : (result?.classes ?? []);
  const items: PreviewItem[] = classes.flatMap((owner) => {
    if (heap) {
      const fields = owner.fields.filter((field) => !field.isStatic);
      return [
        {
          id: owner.name,
          title: `class ${owner.name}`,
          subtitle: `Line ${owner.location.line}`,
          kind: "Instance layout",
          fields: fields.map((field) => ({
            type: `Line ${field.location.line}`,
            name: `${field.type} ${field.name}`,
            value:
              field.initializer.kind === "none"
                ? "—"
                : field.initializer.source,
          })),
          explanation: `Each future ${owner.name} instance has its own copy of these fields. Initializers appear as written in the editor.`,
        },
      ];
    }
    return owner.callables.map((callable) => ({
      id: owner.name + "." + callable.signature,
      title: callable.signature,
      subtitle: `class ${owner.name}`,
      kind: callable.kind === "constructor" ? "Constructor" : "Method",
      fields: [
        {
          type: "Declaration",
          name: callable.name,
          value: `Line ${callable.location.line}`,
        },
      ],
      explanation: `Each invocation of ${callable.name} creates a separate stack frame for its parameters and local variables.`,
    }));
  });
  let status;
  if (pending) status = "Reading declarations…";
  else if (!classes.length)
    status =
      result?.status === "empty"
        ? "Type a class to see its declarations here."
        : "Waiting for valid declarations. Check source diagnostics.";
  else if (!items.length) status = "No explicit methods or constructors.";

  return (
    <section aria-label="Before Run" aria-busy={pending}>
      <div className="region-heading">
        <div>
          <h3>{heap ? "Heap" : "Stack"}</h3>
          <p>{heap ? "Objects & instance fields" : "Methods & stack frames"}</p>
        </div>
        <button
          className="subtle-button"
          onClick={controls.toggle}
          aria-pressed={controls.visible}
        >
          {controls.visible ? <EyeOff size={14} /> : <Eye size={14} />}
          {controls.visible ? "Hide preview" : "Show preview"}
        </button>
      </div>
      {controls.visible ? (
        <div className="memory-canvas">
          <div className="canvas-label">
            <span className="region-dot" />
            {heap ? "INSTANCE LAYOUTS" : "FRAME DECLARATIONS"}
            <span>{String(items.length).padStart(2, "0")}</span>
          </div>
          {status && <p role="status">{status}</p>}
          <div className="sample-grid">
            {items.map((item) => (
              <SampleCard
                key={item.id}
                item={item}
                selected={controls.selectedId === item.id}
                onSelect={() => controls.select(item.id)}
              />
            ))}
          </div>
          {items.length > 0 && (
            <p className="canvas-caption">
              {heap
                ? "Each object gets its own instance fields when created."
                : "A frame appears on the stack when a method or constructor is called."}
            </p>
          )}
          {!pending && result?.status === "partial" && (
            <p>
              Partial overview. See source diagnostics for omitted constructs.
            </p>
          )}
        </div>
      ) : (
        <div className="memory-empty">
          <Box size={30} />
          <h4>Preview hidden</h4>
          <button className="secondary-button" onClick={controls.toggle}>
            Show declarations
          </button>
        </div>
      )}
      <ItemInspector
        item={
          controls.visible
            ? items.find((item) => item.id === controls.selectedId)
            : undefined
        }
        onClose={() => controls.select(null)}
      />
    </section>
  );
}
