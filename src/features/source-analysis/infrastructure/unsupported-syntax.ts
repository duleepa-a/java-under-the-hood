import type { CstNode } from "java-parser";
import type { SourceDiagnostic } from "../domain/source-analysis";
import { location, walk } from "@/lib/java/cst";

const UNSUPPORTED_RULES: Readonly<Record<string, string>> = {
  packageDeclaration: "Package declarations are not resolved",
  importDeclaration: "Imports and external libraries are not resolved",
  interfaceDeclaration: "Interfaces are not summarized",
  enumDeclaration: "Enums are not summarized",
  recordDeclaration: "Records are not summarized",
  annotation: "Annotations are not interpreted",
  typeParameters: "Generic type parameters are not resolved",
  typeArguments: "Generic type arguments are not resolved",
  classExtends: "Inheritance is not resolved",
  classImplements: "Implemented interfaces are not resolved",
  classPermits: "Sealed class permits clauses are not resolved",
  throws:
    "Declared exceptions are not resolved or included in the signature summary",
  lambdaExpression: "Lambda expressions are not analyzed",
  basicForStatement: "Loop bodies are not analyzed",
  enhancedForStatement: "Loop bodies are not analyzed",
  whileStatement: "Loop bodies are not analyzed",
  doStatement: "Loop bodies are not analyzed",
  ifStatement: "Conditional branches are not analyzed",
  switchStatement: "Switch statements are not analyzed",
  switchExpression: "Switch expressions are not analyzed",
  tryStatement: "Exception handling is not analyzed",
  throwStatement: "Throw statements are not analyzed",
  synchronizedStatement: "Concurrency is not analyzed",
  staticInitializer: "Static initializer blocks are not evaluated",
  instanceInitializer: "Instance initializer blocks are not evaluated",
  variableArityParameter:
    "Variable-arity parameters are displayed as source only",
};

export function unsupportedDiagnostics(root: CstNode): SourceDiagnostic[] {
  const diagnostics: SourceDiagnostic[] = [];
  walk(root, (node) => {
    const message = UNSUPPORTED_RULES[node.name];
    if (message)
      diagnostics.push({
        code: `unsupported-${node.name}`,
        severity: "warning",
        message: `${message} in this declaration overview.`,
        location: location(node),
      });
  });
  return diagnostics;
}
