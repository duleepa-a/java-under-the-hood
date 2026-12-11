import { parse, type CstNode } from "java-parser";
import {
  child,
  children,
  descendants,
  hasModifier,
  location,
  tokens,
  walk,
} from "@/lib/java/cst";
import type { Program, ProgramField, ProgramMethod } from "../domain/program";
import { SimulationFault } from "../domain/simulation-fault";
import { readValue } from "./expression-reader";
import {
  checkModifiers,
  checkName,
  readType,
  reject,
  required,
} from "./parser-policy";
import { readMethod } from "./method-reader";

const BLOCKED_RULES = new Set([
  "packageDeclaration",
  "importDeclaration",
  "annotation",
  "typeParameters",
  "typeArguments",
  "classExtends",
  "classImplements",
  "classPermits",
  "throws",
  "recordDeclaration",
  "enumDeclaration",
  "interfaceDeclaration",
  "staticInitializer",
  "instanceInitializer",
]);

export function readProgram(source: string): Program {
  if (!source.trim())
    throw new SimulationFault(
      "invalid",
      "Enter a supported Java program before running.",
      null,
    );
  if (source.length > 50_000)
    throw new SimulationFault(
      "limit",
      "Simulation is limited to 50,000 source characters.",
      null,
    );
  let root: CstNode;
  try {
    root = parse(source);
  } catch {
    throw new SimulationFault(
      "invalid",
      "This source could not be parsed. Correct the source diagnostics before running.",
      null,
    );
  }
  walk(root, (node) => {
    if (BLOCKED_RULES.has(node.name))
      reject(
        node,
        `${node.name} is outside this simulator's supported subset.`,
      );
  });
  const unit = required(root, "ordinaryCompilationUnit");
  const types = children(unit, "typeDeclaration");
  if (types.length !== 1)
    reject(unit, "Simulation requires exactly one ordinary top-level class.");
  const declaration = required(types[0], "classDeclaration");
  checkModifiers(declaration, "classModifier", ["public"]);
  const normalClass = required(declaration, "normalClassDeclaration");
  if (descendants(root, "normalClassDeclaration").length !== 1)
    reject(
      root,
      "Nested and local classes are not supported by the simulator.",
    );
  const name = tokens(required(normalClass, "typeIdentifier"))[0].image;
  if (["String", "System"].includes(name))
    reject(normalClass, "Classes named String or System are not supported.");
  const fields: ProgramField[] = [];
  const methods: ProgramMethod[] = [];
  let constructor: ProgramMethod | null = null;
  for (const item of children(
    required(normalClass, "classBody"),
    "classBodyDeclaration",
  )) {
    const member = child(item, "classMemberDeclaration");
    const field = member && child(member, "fieldDeclaration");
    const method = member && child(member, "methodDeclaration");
    const constructorNode = child(item, "constructorDeclaration");
    if (field) {
      checkModifiers(field, "fieldModifier", ["public", "private", "static"]);
      const type = readType(required(field, "unannType"), name);
      for (const variable of children(
        required(field, "variableDeclaratorList"),
        "variableDeclarator",
      )) {
        const id = required(variable, "variableDeclaratorId");
        if (tokens(id).length !== 1)
          reject(id, "Array fields are not supported.");
        const fieldName = tokens(id)[0].image;
        checkName(fieldName, field, name);
        const initializer = child(variable, "variableInitializer");
        const value = initializer ? readValue(tokens(initializer)) : null;
        if (value && value.kind !== "literal")
          reject(
            variable,
            "Field initializers must be supported literals, not references or expressions.",
          );
        if (fields.some((existing) => existing.name === fieldName))
          reject(variable, "Field names must be unique.");
        fields.push({
          name: fieldName,
          type,
          isStatic: hasModifier(field, "fieldModifier", "static"),
          initialValue: value?.kind === "literal" ? value.value : null,
          location: location(variable),
        });
      }
    } else if (method) {
      const parsed = readMethod(method, name);
      if (methods.some((existing) => existing.name === parsed.name))
        reject(
          method,
          "Method overloading is not supported. Use unique method names.",
        );
      methods.push(parsed);
    } else if (constructorNode) {
      if (constructor)
        reject(constructorNode, "Constructor overloading is not supported.");
      constructor = readMethod(constructorNode, name, true);
    } else reject(item, "This class member is not supported by the simulator.");
  }
  const main = methods.find((method) => method.name === "main");
  const mainNode = descendants(normalClass, "methodDeclaration").find(
    (node) =>
      tokens(required(required(node, "methodHeader"), "methodDeclarator"))[0]
        .image === "main",
  );
  if (
    !main ||
    !main.isStatic ||
    main.parameters.length !== 1 ||
    main.parameters[0].type !== "String[]" ||
    !mainNode ||
    !hasModifier(mainNode, "methodModifier", "public")
  )
    reject(
      normalClass,
      "Provide public static void main(String[] args) as the entry point.",
    );
  for (const method of [...methods, ...(constructor ? [constructor] : [])]) {
    for (const statement of method.statements) {
      if (
        (statement.kind === "declare" || statement.kind === "assign") &&
        statement.expression.kind === "new" &&
        statement.expression.className !== name
      )
        throw new SimulationFault(
          "unsupported",
          `Only new ${name}(...) is supported.`,
          statement.location,
        );
      if (
        statement.kind === "call" &&
        (!methods.some((item) => item.name === statement.path.at(-1)) ||
          statement.path.at(-1) === "main")
      )
        throw new SimulationFault(
          "unsupported",
          "Only this class's non-main void methods can be called.",
          statement.location,
        );
    }
  }
  return {
    name,
    fields,
    methods,
    constructor,
    location: location(normalClass),
  };
}
