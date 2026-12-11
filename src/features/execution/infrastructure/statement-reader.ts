import type { CstNode } from "java-parser";
import { child, children, location, tokens } from "@/lib/java/cst";
import type { Statement } from "../domain/program";
import { checkName, reject } from "./parser-policy";
import {
  readArguments,
  readExpression,
  readPath,
  readValue,
} from "./expression-reader";

export function readStatements(body: CstNode, className: string): Statement[] {
  const list = child(body, "blockStatements");
  const result: Statement[] = [];
  for (const declaration of list ? children(list, "blockStatement") : []) {
    if (result.at(-1)?.kind === "return")
      reject(declaration, "Statements after return are not supported.");
    const local = child(declaration, "localVariableDeclarationStatement");
    if (local) {
      const values = tokens(local);
      const [type, name, equals] = values;
      if (
        !["int", "boolean", "String", className].includes(type.image) ||
        name?.tokenType.name !== "Identifier" ||
        equals?.image !== "="
      )
        reject(
          local,
          "Local declarations require one supported type, one name, and an initializer.",
        );
      checkName(name.image, local, className);
      result.push({
        kind: "declare",
        type: type.image,
        name: name.image,
        expression: readExpression(values.slice(3, -1)),
        location: location(local),
      });
      continue;
    }
    const statement = child(declaration, "statement");
    const simple =
      statement && child(statement, "statementWithoutTrailingSubstatement");
    const expression = simple && child(simple, "expressionStatement");
    const returned = simple && child(simple, "returnStatement");
    if (returned) {
      if (
        tokens(returned)
          .map((token) => token.image)
          .join("") !== "return;"
      )
        reject(returned, "Only void return statements are supported.");
      result.push({ kind: "return", location: location(returned) });
      continue;
    }
    if (!expression)
      reject(
        declaration,
        "Only local declarations, simple assignments, void calls, println, and void return are supported. Loops, branches, nested blocks, and other statements are blocked.",
      );
    const values = tokens(expression).slice(0, -1);
    const equalsIndex = values.findIndex((token) => token.image === "=");
    if (equalsIndex >= 0) {
      result.push({
        kind: "assign",
        path: readPath(values.slice(0, equalsIndex)),
        expression: readExpression(values.slice(equalsIndex + 1)),
        location: location(expression),
      });
      continue;
    }
    const openIndex = values.findIndex((token) => token.image === "(");
    if (openIndex < 0 || values.at(-1)?.image !== ")")
      reject(
        expression,
        "Only simple assignment and void call expression statements are supported.",
      );
    const prefix = values.slice(0, openIndex);
    const args = values.slice(openIndex + 1, -1);
    if (prefix.map((token) => token.image).join("") === "System.out.println") {
      result.push({
        kind: "print",
        expression: args.length ? readValue(args) : null,
        location: location(expression),
      });
    } else {
      result.push({
        kind: "call",
        path: readPath(prefix),
        args: readArguments(args),
        location: location(expression),
      });
    }
  }
  return result;
}
