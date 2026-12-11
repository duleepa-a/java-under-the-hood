import type { SourceLocation } from "@/features/source-analysis/domain/source-analysis";
import type { Binding, MemoryState, RuntimeValue } from "../domain/execution";
import type { NamePath, Program, ValueExpression } from "../domain/program";
import { SimulationFault } from "../domain/simulation-fault";

export type AssignmentTarget =
  | { kind: "local"; frameId: string; binding: Binding }
  | { kind: "field"; objectId: string; binding: Binding }
  | { kind: "static"; binding: Binding };

export class MemoryAccess {
  constructor(
    private readonly state: MemoryState,
    private readonly program: Program,
  ) {}
  private fail(
    message: string,
    location: SourceLocation,
    kind: SimulationFault["kind"] = "runtime",
  ): never {
    throw new SimulationFault(kind, message, location);
  }
  frame(location: SourceLocation) {
    const frame = this.state.frames.at(-1);
    if (!frame)
      return this.fail("No active method frame is available.", location);
    return frame;
  }

  receiver(name: string, location: SourceLocation): string {
    const value = name === "this" ? this.frame(location).receiverId : null;
    if (name === "this") {
      if (!value)
        this.fail(
          "this cannot be used in a static method.",
          location,
          "invalid",
        );
      return value;
    }
    const resolved = this.read({ kind: "read", path: [name] }, location);
    if (resolved.kind === "null")
      this.fail(
        `Cannot access a field or method through null (${name}).`,
        location,
      );
    if (resolved.kind !== "reference")
      this.fail(
        `${name} is not a supported object reference.`,
        location,
        "invalid",
      );
    return resolved.objectId;
  }

  target(path: NamePath, location: SourceLocation): AssignmentTarget {
    const frame = this.frame(location);
    if (path.length === 1) {
      const local = frame.locals.find((binding) => binding.name === path[0]);
      if (local) return { kind: "local", frameId: frame.id, binding: local };
      const field = this.program.fields.find((item) => item.name === path[0]);
      if (!field)
        return this.fail(
          `Unknown variable or field: ${path[0]}.`,
          location,
          "invalid",
        );
      if (field.isStatic) return this.staticTarget(field.name, location);
      if (!frame.receiverId)
        this.fail(
          `Instance field ${field.name} requires an object reference.`,
          location,
          "invalid",
        );
      return this.fieldTarget(frame.receiverId, field.name, location);
    }
    if (path[0] === this.program.name)
      return this.staticTarget(path[1], location);
    return this.fieldTarget(
      this.receiver(path[0], location),
      path[1],
      location,
    );
  }

  staticTarget(name: string, location: SourceLocation): AssignmentTarget {
    const binding = this.state.staticFields.find((item) => item.name === name);
    if (!binding)
      return this.fail(
        `Unknown static field: ${name}. Access instance fields through an object.`,
        location,
        "invalid",
      );
    return { kind: "static", binding };
  }

  fieldTarget(
    objectId: string,
    name: string,
    location: SourceLocation,
  ): AssignmentTarget {
    const binding = this.state.heap
      .find((item) => item.id === objectId)
      ?.fields.find((item) => item.name === name);
    if (!binding)
      return this.fail(
        `Unknown instance field: ${name}. Access static fields through ${this.program.name}.`,
        location,
        "invalid",
      );
    return { kind: "field", objectId, binding };
  }

  read(expression: ValueExpression, location: SourceLocation): RuntimeValue {
    if (expression.kind === "literal") return expression.value;
    if (expression.path.length === 1 && expression.path[0] === "this")
      return { kind: "reference", objectId: this.receiver("this", location) };
    const value = this.target(expression.path, location).binding.value;
    if (value.kind === "unavailable")
      this.fail(
        "main's args array is not modeled and cannot be read by this simulator.",
        location,
        "unsupported",
      );
    return value;
  }
}
