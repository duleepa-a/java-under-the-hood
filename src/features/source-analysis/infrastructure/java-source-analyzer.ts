import { parse, type CstNode } from "java-parser";
import type {
  SourceAnalysis,
  SourceAnalyzer,
  SourceCallable,
  SourceClass,
  SourceDiagnostic,
  SourceField,
} from "../domain/source-analysis";
import {
  child,
  children,
  descendants,
  hasModifier,
  location,
  sourceText,
  tokens,
} from "@/lib/java/cst";
import { readInitializer } from "./field-initializer";
import { unsupportedDiagnostics } from "./unsupported-syntax";

export const MAX_SOURCE_LENGTH = 50_000;

function readFields(
  node: CstNode,
  source: string,
  diagnostics: SourceDiagnostic[],
): SourceField[] {
  const type = sourceText(child(node, "unannType"), source);
  const declaratorList = child(node, "variableDeclaratorList");
  return (
    declaratorList ? children(declaratorList, "variableDeclarator") : []
  ).map((declaration) => {
    const id = child(declaration, "variableDeclaratorId");
    const name = id ? tokens(id)[0].image : "";
    const suffix = id ? sourceText(child(id, "dims"), source) : "";
    const initializer = readInitializer(
      child(declaration, "variableInitializer"),
      source,
    );
    if (initializer.kind === "unsupported")
      diagnostics.push({
        code: "unsupported-initializer",
        severity: "warning",
        message: `Initializer for ${name} is an expression; it is shown as source only and is not evaluated.`,
        location: location(declaration),
      });
    if (type.includes("[") || suffix)
      diagnostics.push({
        code: "array-field",
        severity: "warning",
        message: `Array field ${name} is shown as a declaration only; array contents are not modeled.`,
        location: location(declaration),
      });
    return {
      name,
      type: type + suffix,
      isStatic: hasModifier(node, "fieldModifier", "static"),
      initializer,
      location: location(declaration),
    };
  });
}

function readCallable(
  node: CstNode,
  source: string,
  kind: SourceCallable["kind"],
): SourceCallable {
  const header = kind === "method" ? child(node, "methodHeader") : node;
  const declarator =
    header &&
    child(
      header,
      kind === "method" ? "methodDeclarator" : "constructorDeclarator",
    );
  const declaratorTokens = declarator ? tokens(declarator) : [];
  const name = declaratorTokens[0]?.image ?? "";
  const result = header && child(header, "result");
  const isStatic =
    kind === "method" && hasModifier(node, "methodModifier", "static");
  const signature = `${isStatic ? "static " : ""}${result ? sourceText(result, source) + " " : ""}${sourceText(declarator, source)}`;
  return { kind, name, signature, isStatic, location: location(node) };
}

function readClass(
  node: CstNode,
  source: string,
  diagnostics: SourceDiagnostic[],
): SourceClass {
  const name = sourceText(child(node, "typeIdentifier"), source);
  const fields: SourceField[] = [];
  const callables: SourceCallable[] = [];
  const body = child(node, "classBody");
  for (const declaration of body
    ? children(body, "classBodyDeclaration")
    : []) {
    const member = child(declaration, "classMemberDeclaration");
    const field = member && child(member, "fieldDeclaration");
    const method = member && child(member, "methodDeclaration");
    const constructor = child(declaration, "constructorDeclaration");
    if (field) fields.push(...readFields(field, source, diagnostics));
    if (method) callables.push(readCallable(method, source, "method"));
    if (constructor)
      callables.push(readCallable(constructor, source, "constructor"));
  }
  return { name, fields, callables, location: location(node) };
}

function parseDiagnostic(error: unknown, source: string): SourceDiagnostic {
  // java-parser exposes errors as text. Only extract coordinates; never leak its rule stack.
  const match =
    error instanceof Error
      ? /line: (\d+), column: (\d+)/.exec(error.message)
      : null;
  const lines = source.split("\n");
  return {
    code: "parse-error",
    severity: "error",
    message:
      "Could not parse this source. Check for incomplete declarations, missing delimiters, or syntax unsupported by the Java parser. No declarations are shown until it parses.",
    location: match
      ? { line: Number(match[1]), column: Number(match[2]) }
      : { line: lines.length, column: lines.at(-1)!.length + 1 },
  };
}

export const javaSourceAnalyzer: SourceAnalyzer = {
  async analyze(source): Promise<SourceAnalysis> {
    if (!source.trim())
      return { status: "empty", classes: [], diagnostics: [] };
    if (source.length > MAX_SOURCE_LENGTH)
      return {
        status: "invalid",
        classes: [],
        diagnostics: [
          {
            code: "source-too-large",
            severity: "error",
            message:
              "Live analysis is limited to 50,000 characters. Shorten the example to continue.",
            location: null,
          },
        ],
      };
    try {
      const root = parse(source);
      const diagnostics = unsupportedDiagnostics(root);
      const unit = child(root, "ordinaryCompilationUnit");
      const declarations = unit ? children(unit, "typeDeclaration") : [];
      const classes: SourceClass[] = [];
      for (const declaration of declarations) {
        const classDeclaration = child(declaration, "classDeclaration");
        const normalClass =
          classDeclaration && child(classDeclaration, "normalClassDeclaration");
        if (normalClass)
          classes.push(readClass(normalClass, source, diagnostics));
      }
      const topLevelLocations = new Set(
        classes.map((item) => `${item.location.line}:${item.location.column}`),
      );
      for (const declaration of descendants(root, "normalClassDeclaration")) {
        const position = location(declaration);
        if (!topLevelLocations.has(`${position.line}:${position.column}`))
          diagnostics.push({
            code: "nested-type",
            severity: "warning",
            message:
              "Nested and local class declarations are not included in this overview.",
            location: position,
          });
      }
      if (classes.length > 1)
        diagnostics.push({
          code: "multiple-classes",
          severity: "warning",
          message:
            "Multiple top-level classes are summarized independently. The planned MVP simulator targets a single class.",
          location: classes[1].location,
        });
      if (!classes.length && !diagnostics.length)
        diagnostics.push({
          code: "no-class",
          severity: "warning",
          message:
            "No ordinary top-level class declarations were found. This overview summarizes classes only.",
          location: null,
        });
      diagnostics.sort(
        (a, b) =>
          (a.location?.line ?? 0) - (b.location?.line ?? 0) ||
          (a.location?.column ?? 0) - (b.location?.column ?? 0),
      );
      return {
        status: diagnostics.length ? "partial" : "ready",
        classes,
        diagnostics,
      };
    } catch (error: unknown) {
      return {
        status: "invalid",
        classes: [],
        diagnostics: [parseDiagnostic(error, source)],
      };
    }
  },
};
