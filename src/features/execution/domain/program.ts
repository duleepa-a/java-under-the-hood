import type { SourceLocation } from "@/features/source-analysis/domain/source-analysis";
import type { RuntimeValue } from "./execution";

export type NamePath = readonly string[];
export type ValueExpression =
  { kind: "literal"; value: RuntimeValue } | { kind: "read"; path: NamePath };
export type Expression =
  | ValueExpression
  | { kind: "new"; className: string; args: readonly ValueExpression[] };
export type Statement = { location: SourceLocation } & (
  | { kind: "declare"; name: string; type: string; expression: Expression }
  | { kind: "assign"; path: NamePath; expression: Expression }
  | { kind: "call"; path: NamePath; args: readonly ValueExpression[] }
  | { kind: "print"; expression: ValueExpression | null }
  | { kind: "return" }
);
export type ProgramField = {
  name: string;
  type: string;
  isStatic: boolean;
  initialValue: RuntimeValue | null;
  location: SourceLocation;
};
export type ProgramMethod = {
  name: string;
  isStatic: boolean;
  parameters: readonly { name: string; type: string }[];
  statements: readonly Statement[];
  location: SourceLocation;
  end: SourceLocation;
};
export type Program = {
  name: string;
  fields: readonly ProgramField[];
  constructor: ProgramMethod | null;
  methods: readonly ProgramMethod[];
  location: SourceLocation;
};
