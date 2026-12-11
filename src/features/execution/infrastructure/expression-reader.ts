import type { IToken } from "java-parser";
import type { Expression, NamePath, ValueExpression } from "../domain/program";
import type { RuntimeValue } from "../domain/execution";
import { SimulationFault } from "../domain/simulation-fault";

function unsupported(items: readonly IToken[], message: string): never {
  throw new SimulationFault(
    "unsupported",
    message,
    items[0]
      ? { line: items[0].startLine, column: items[0].startColumn }
      : null,
  );
}

export function readPath(items: readonly IToken[]): NamePath {
  if (
    items.length === 0 ||
    items.length > 3 ||
    items.length % 2 === 0 ||
    items.some((token, index) =>
      index % 2
        ? token.image !== "."
        : token.tokenType.name !== "Identifier" && token.image !== "this",
    )
  ) {
    return unsupported(
      items,
      "Only a simple name or one-level field access is supported.",
    );
  }
  return items
    .filter((_, index) => index % 2 === 0)
    .map((token) => token.image);
}

function stringValue(token: IToken): RuntimeValue {
  const characters = token.image.slice(1, -1);
  let value = "";
  for (let index = 0; index < characters.length; index++) {
    const character = characters[index];
    if (character !== "\\") {
      value += character;
      continue;
    }
    const escape = characters[++index];
    switch (escape) {
      case "n":
        value += "\n";
        break;
      case "r":
        value += "\r";
        break;
      case "t":
        value += "\t";
        break;
      case "b":
        value += "\b";
        break;
      case "f":
        value += "\f";
        break;
      case "\\":
        value += "\\";
        break;
      case '"':
        value += '"';
        break;
      case "'":
        value += "'";
        break;
      default:
        unsupported(
          [token],
          "Only common quoted string escapes are supported; Unicode, octal, and space escapes are not simulated.",
        );
    }
  }
  return { kind: "string", value };
}

export function readValue(items: readonly IToken[]): ValueExpression {
  const [first, second] = items;
  if (items.length === 1) {
    if (first.tokenType.name === "StringLiteral")
      return { kind: "literal", value: stringValue(first) };
    if (first.image === "true" || first.image === "false")
      return {
        kind: "literal",
        value: { kind: "boolean", value: first.image === "true" },
      };
    if (first.image === "null")
      return { kind: "literal", value: { kind: "null" } };
  }
  const numericToken =
    items.length === 1
      ? first
      : items.length === 2 && ["+", "-"].includes(first.image)
        ? second
        : undefined;
  if (numericToken?.tokenType.name === "DecimalLiteral") {
    const digits = numericToken.image.replaceAll("_", "");
    if (!/^(0|[1-9][0-9]*)$/.test(digits))
      unsupported(
        items,
        "Only decimal int literals without a long suffix are supported.",
      );
    const value = Number(`${items.length === 2 ? first.image : ""}${digits}`);
    if (!Number.isInteger(value) || value < -2147483648 || value > 2147483647)
      unsupported(
        items,
        "This number is outside the supported Java int range.",
      );
    return { kind: "literal", value: { kind: "int", value } };
  }
  return { kind: "read", path: readPath(items) };
}

export function readArguments(items: readonly IToken[]): ValueExpression[] {
  if (!items.length) return [];
  const groups: IToken[][] = [[]];
  for (const token of items) {
    if (token.image === ",") groups.push([]);
    else groups[groups.length - 1].push(token);
  }
  return groups.map(readValue);
}

export function readExpression(items: readonly IToken[]): Expression {
  if (items[0]?.image !== "new") return readValue(items);
  if (
    items[1]?.tokenType.name !== "Identifier" ||
    items[2]?.image !== "(" ||
    items.at(-1)?.image !== ")"
  )
    unsupported(
      items,
      "Only new ClassName(simple arguments) is supported; arrays and anonymous classes are not supported.",
    );
  return {
    kind: "new",
    className: items[1].image,
    args: readArguments(items.slice(3, -1)),
  };
}
