export type SourceLocation = { line: number; column: number };

export type SourceDiagnostic = {
  code: string;
  severity: "warning" | "error";
  message: string;
  location: SourceLocation | null;
};

export type FieldInitializer =
  | { kind: "none" }
  | {
      kind: "literal";
      literalKind: "number" | "string" | "character" | "boolean" | "null";
      source: string;
    }
  | { kind: "unsupported"; source: string };

export type SourceField = {
  name: string;
  type: string;
  isStatic: boolean;
  initializer: FieldInitializer;
  location: SourceLocation;
};

export type SourceCallable = {
  kind: "constructor" | "method";
  name: string;
  signature: string;
  isStatic: boolean;
  location: SourceLocation;
};

export type SourceClass = {
  name: string;
  fields: readonly SourceField[];
  callables: readonly SourceCallable[];
  location: SourceLocation;
};

export type SourceAnalysis = {
  status: "empty" | "ready" | "partial" | "invalid";
  classes: readonly SourceClass[];
  diagnostics: readonly SourceDiagnostic[];
};

// No parser-specific types cross this boundary. Analysis never produces runtime values.
export type SourceAnalyzer = {
  analyze: (source: string) => Promise<SourceAnalysis>;
};
