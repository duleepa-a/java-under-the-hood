export type MemoryTab = "heap" | "stack" | "class-data" | "all";

export type PreviewItem = {
  id: string;
  title: string;
  subtitle: string;
  kind: string;
  fields: readonly { name: string; value: string; type: string }[];
  explanation: string;
};
