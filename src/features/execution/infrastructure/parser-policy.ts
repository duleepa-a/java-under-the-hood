import type { CstNode } from "java-parser";
import { child, children, location, tokens } from "@/lib/java/cst";
import { SimulationFault } from "../domain/simulation-fault";

export function reject(node: CstNode, message: string): never {
  throw new SimulationFault("unsupported", message, location(node));
}

export function required(node: CstNode, name: string): CstNode {
  const found = child(node, name);
  if (!found)
    reject(node, `This ${node.name} form is not supported by the simulator.`);
  return found;
}

export function readType(node: CstNode, className: string): string {
  const values = tokens(node).map((token) => token.image);
  if (
    values.length !== 1 ||
    !["int", "boolean", "String", className].includes(values[0])
  )
    reject(
      node,
      `Supported value types are int, boolean, String, and ${className} references only.`,
    );
  return values[0];
}

export function checkModifiers(
  node: CstNode,
  rule: string,
  allowed: readonly string[],
) {
  const modifiers = children(node, rule)
    .flatMap(tokens)
    .map((token) => token.image);
  if (
    new Set(modifiers).size !== modifiers.length ||
    modifiers.some((modifier) => !allowed.includes(modifier))
  )
    reject(
      node,
      "This declaration uses modifiers outside the simulator's supported subset.",
    );
  if (modifiers.includes("private") && modifiers.includes("public"))
    reject(node, "A declaration cannot be both public and private.");
}

export function checkName(name: string, node: CstNode, className: string) {
  if (["System", className].includes(name))
    reject(node, `Names that shadow System or ${className} are not supported.`);
}
