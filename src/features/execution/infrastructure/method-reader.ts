import type { CstNode } from "java-parser";
import { child, children, hasModifier, location, tokens } from "@/lib/java/cst";
import type { ProgramMethod } from "../domain/program";
import {
  checkModifiers,
  checkName,
  readType,
  reject,
  required,
} from "./parser-policy";
import { readStatements } from "./statement-reader";

export function readMethod(
  node: CstNode,
  className: string,
  constructor = false,
): ProgramMethod {
  checkModifiers(
    node,
    constructor ? "constructorModifier" : "methodModifier",
    constructor ? ["public", "private"] : ["public", "private", "static"],
  );
  const header = constructor ? node : required(node, "methodHeader");
  if (
    !constructor &&
    tokens(required(header, "result"))
      .map((token) => token.image)
      .join("") !== "void"
  )
    reject(
      node,
      "Only void methods are supported; returned expression values are not simulated.",
    );
  const declarator = required(
    header,
    constructor ? "constructorDeclarator" : "methodDeclarator",
  );
  const name = tokens(declarator)[0].image;
  if (constructor && name !== className)
    reject(node, "The constructor name must match its class.");
  if (child(declarator, "dims") || child(declarator, "receiverParameter"))
    reject(
      node,
      "Array-returning methods and receiver parameters are not supported.",
    );
  const list = child(declarator, "formalParameterList");
  const parameters = (list ? children(list, "formalParameter") : []).map(
    (parameter) => {
      const regular = required(parameter, "variableParaRegularParameter");
      if (children(regular, "variableModifier").length)
        reject(parameter, "Parameter modifiers are not supported.");
      const typeNode = required(regular, "unannType");
      const id = required(regular, "variableDeclaratorId");
      const parameterName = tokens(id)[0].image;
      checkName(parameterName, parameter, className);
      // main's args is an opaque input, never a fabricated heap object.
      const typeText = [...tokens(typeNode), ...tokens(id).slice(1)]
        .map((token) => token.image)
        .join("");
      const type =
        name === "main" && typeText === "String[]"
          ? "String[]"
          : readType(typeNode, className);
      if (type !== "String[]" && tokens(id).length !== 1)
        reject(
          parameter,
          "Array parameters are supported only for main's String[] args.",
        );
      return { name: parameterName, type };
    },
  );
  if (
    new Set(parameters.map((parameter) => parameter.name)).size !==
    parameters.length
  )
    reject(node, "Parameter names must be unique.");
  const body = constructor
    ? required(node, "constructorBody")
    : required(required(node, "methodBody"), "block");
  if (child(body, "explicitConstructorInvocation"))
    reject(
      body,
      "Explicit this(...) and super(...) constructor calls are not supported.",
    );
  return {
    name,
    isStatic: !constructor && hasModifier(node, "methodModifier", "static"),
    parameters,
    statements: readStatements(body, className),
    location: location(node),
    end: { line: body.location.endLine, column: body.location.endColumn },
  };
}
