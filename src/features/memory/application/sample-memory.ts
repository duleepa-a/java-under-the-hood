import type { MemoryTab, PreviewItem } from "../domain/preview";

// Static illustrations for Phase 1. These are never derived from editor content.
export const SAMPLE_MEMORY: Record<MemoryTab, readonly PreviewItem[]> = {
  heap: [
    {
      id: "student-1",
      title: "Student",
      subtitle: "Object #1",
      kind: "Instance",
      fields: [{ name: "name", value: '"Alice"', type: "String" }],
      explanation:
        "An illustrative Student instance. Its name is an instance field. String content is shown inline for readability; this preview does not model String objects or interning.",
    },
    {
      id: "student-2",
      title: "Student",
      subtitle: "Object #2",
      kind: "Instance",
      fields: [{ name: "name", value: '"Bob"', type: "String" }],
      explanation:
        "A separate illustrative Student instance has its own name field. Object #2 is an educational identity, not a physical memory address.",
    },
  ],
  stack: [
    {
      id: "main-frame",
      title: "Student.main",
      subtitle: "Thread: main · frame #1",
      kind: "Frame",
      fields: [
        { name: "s1", value: "→ Student #1", type: "reference" },
        { name: "s2", value: "→ Student #2", type: "reference" },
      ],
      explanation:
        "Each thread has its own JVM stack. This sample frame illustrates local references to the two heap instances. A reference is not the object itself. The args parameter is omitted from this simplified illustration.",
    },
  ],
  "class-data": [
    {
      id: "student-class",
      title: "Student",
      subtitle: "Class-level information",
      kind: "Class",
      fields: [
        {
          name: "university",
          value: '"UCSC" → "MIT"',
          type: "static String · illustrative change",
        },
        {
          name: "Student(String name)",
          value: "constructor",
          type: "signature",
        },
        { name: "main(String[] args)", value: "void", type: "static method" },
      ],
      explanation:
        "Static state is associated with the declaring class and shared across instances. This logical view illustrates an initializer and a later assignment; it does not show a current run value or a physical method-area layout. JVM implementations vary.",
    },
  ],
};

export const MEMORY_TABS = [
  { id: "heap", label: "Heap", description: "Objects & instance fields" },
  { id: "stack", label: "Stack", description: "Frames & local references" },
  {
    id: "class-data",
    label: "Class Data",
    description: "Static state & method metadata",
  },
] as const;
