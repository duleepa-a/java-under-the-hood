import type { CstNode } from "java-parser";
import type { FieldInitializer } from "../domain/source-analysis";
import { sourceText, tokens } from "@/lib/java/cst";

const NUMERIC_LITERALS = new Set([
  "DecimalLiteral",
  "HexLiteral",
  "OctalLiteral",
  "BinaryLiteral",
  "FloatLiteral",
  "HexFloatLiteral",
]);

export function readInitializer(
  node: CstNode | undefined,
  source: string,
): FieldInitializer {
  if (!node) return { kind: "none" };
  const initializerTokens = tokens(node);
  const text = sourceText(node, source);
  const [first, second] = initializerTokens;
  if (
    initializerTokens.length === 2 &&
    (first.image === "-" || first.image === "+") &&
    NUMERIC_LITERALS.has(second.tokenType.name)
  ) {
    return { kind: "literal", literalKind: "number", source: text };
  }
  if (initializerTokens.length === 1) {
    const name = first.tokenType.name;
    if (NUMERIC_LITERALS.has(name))
      return { kind: "literal", literalKind: "number", source: text };
    if (name === "StringLiteral")
      return { kind: "literal", literalKind: "string", source: text };
    if (name === "CharLiteral")
      return { kind: "literal", literalKind: "character", source: text };
    if (first.image === "true" || first.image === "false")
      return { kind: "literal", literalKind: "boolean", source: text };
    if (first.image === "null")
      return { kind: "literal", literalKind: "null", source: text };
  }
  return { kind: "unsupported", source: text };
}
