import type { SourceLocation } from "@/features/source-analysis/domain/source-analysis";
import type { RuntimeValue } from "../domain/execution";
import { SimulationFault } from "../domain/simulation-fault";

export function defaultValue(type: string): RuntimeValue {
  if (type === "int") return { kind: "int", value: 0 };
  if (type === "boolean") return { kind: "boolean", value: false };
  return { kind: "null" };
}

export function checkValue(
  className: string,
  type: string,
  value: RuntimeValue,
  location: SourceLocation,
) {
  let compatible: boolean;
  switch (type) {
    case "String[]":
      compatible = value.kind === "unavailable";
      break;
    case "int":
      compatible = value.kind === "int";
      break;
    case "boolean":
      compatible = value.kind === "boolean";
      break;
    case "String":
      compatible = value.kind === "string" || value.kind === "null";
      break;
    default:
      compatible =
        type === className &&
        (value.kind === "reference" || value.kind === "null");
  }
  if (!compatible)
    throw new SimulationFault(
      "invalid",
      `A ${value.kind} value cannot be assigned to ${type}.`,
      location,
    );
}
