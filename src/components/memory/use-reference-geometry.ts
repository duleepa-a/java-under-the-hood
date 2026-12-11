import { useLayoutEffect, useRef, useState } from "react";
import type { StackReference } from "@/features/memory/domain/recorded-references";
import { referencePath } from "@/features/memory/domain/reference-layout";

export type MeasuredEdge = { reference: StackReference; path: string };

export function useReferenceGeometry(references: readonly StackReference[]) {
  const canvasRef = useRef<HTMLDivElement>(null);
  const sources = useRef(new Map<string, HTMLElement>());
  const targets = useRef(new Map<string, HTMLElement>());
  const [edges, setEdges] = useState<MeasuredEdge[]>([]);

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const canvasElement: HTMLDivElement = canvas;
    let scheduled = 0;
    function measure() {
      const bounds = canvasElement.getBoundingClientRect();
      const measured = references.flatMap((reference): MeasuredEdge[] => {
        const source = sources.current
          .get(reference.id)
          ?.getBoundingClientRect();
        const target = targets.current
          .get(reference.targetId)
          ?.getBoundingClientRect();
        if (!source?.width || !target?.width) return [];
        const across = target.left > source.right;
        const start = {
          x: (across ? source.right : source.left) - bounds.left,
          y: source.top + source.height / 2 - bounds.top,
        };
        const end = {
          x: target.left - bounds.left,
          y: target.top + target.height / 2 - bounds.top,
        };
        return [
          {
            reference,
            path: referencePath({
              start,
              end,
              direction: across ? "across" : "down",
            }),
          },
        ];
      });
      setEdges((previous) =>
        previous.length === measured.length &&
        previous.every(
          (edge, index) =>
            edge.path === measured[index].path &&
            edge.reference === measured[index].reference,
        )
          ? previous
          : measured,
      );
    }
    function schedule() {
      cancelAnimationFrame(scheduled);
      scheduled = requestAnimationFrame(measure);
    }
    schedule();
    const observer =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(schedule);
    observer?.observe(canvas);
    sources.current.forEach((element) => observer?.observe(element));
    targets.current.forEach((element) => observer?.observe(element));
    window.addEventListener("resize", schedule);
    return () => {
      observer?.disconnect();
      cancelAnimationFrame(scheduled);
      window.removeEventListener("resize", schedule);
    };
  }, [references]);

  function sourceRef(id: string, element: HTMLElement | null) {
    if (element) sources.current.set(id, element);
    else sources.current.delete(id);
  }
  function targetRef(id: string, element: HTMLElement | null) {
    if (element) targets.current.set(id, element);
    else targets.current.delete(id);
  }
  return {
    canvasRef,
    sourceRef,
    targetRef,
    edges: edges.filter((edge) => references.includes(edge.reference)),
  };
}
