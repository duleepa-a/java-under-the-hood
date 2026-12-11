import { MemoryAccess, type AssignmentTarget } from "./memory-access";
import { checkValue, defaultValue } from "./runtime-values";
import type { SourceLocation } from "@/features/source-analysis/domain/source-analysis";
import {
  EMPTY_MEMORY,
  type Binding,
  type ExecutionEvent,
  type ExecutionStep,
  type MemoryState,
  type RuntimeValue,
} from "../domain/execution";
import { reduceMemory } from "../domain/memory-reducer";
import type {
  Expression,
  Program,
  ProgramMethod,
  Statement,
} from "../domain/program";
import { SimulationFault } from "../domain/simulation-fault";

export const SIMULATION_LIMITS = {
  steps: 600,
  objects: 64,
  frames: 16,
  outputCharacters: 20_000,
} as const;
export class SimulationEngine {
  private state: MemoryState = EMPTY_MEMORY;
  readonly steps: ExecutionStep[] = [{ event: null, state: EMPTY_MEMORY }];
  private nextFrame = 1;
  private outputCharacters = 0;

  constructor(private readonly program: Program) {}

  private fail(
    message: string,
    location: SourceLocation,
    kind: SimulationFault["kind"] = "runtime",
  ): never {
    throw new SimulationFault(kind, message, location);
  }

  private emit(event: ExecutionEvent) {
    if (this.steps.length >= SIMULATION_LIMITS.steps)
      this.fail(
        "The recorded-step limit was reached. Use a smaller example or remove recursive calls.",
        event.location,
        "limit",
      );
    this.state = reduceMemory(this.state, event);
    this.steps.push({ event, state: this.state });
  }

  private access() {
    return new MemoryAccess(this.state, this.program);
  }

  private evaluate(
    expression: Expression,
    location: SourceLocation,
  ): RuntimeValue {
    if (expression.kind !== "new")
      return this.access().read(expression, location);
    if (expression.className !== this.program.name)
      this.fail(
        `Only new ${this.program.name}(...) is supported.`,
        location,
        "unsupported",
      );
    const args = expression.args.map((argument) =>
      this.access().read(argument, location),
    );
    if (this.state.heap.length >= SIMULATION_LIMITS.objects)
      this.fail(
        "The simulated object limit was reached. Use a smaller example.",
        location,
        "limit",
      );
    const constructor = this.program.constructor ?? {
      name: this.program.name,
      isStatic: false,
      parameters: [],
      statements: [],
      location,
      end: location,
    };
    this.validateArguments(constructor, args, location);
    const id = `${this.program.name} #${this.state.heap.length + 1}`;
    this.emit({
      type: "OBJECT_ALLOCATED",
      object: {
        id,
        className: this.program.name,
        fields: this.program.fields
          .filter((field) => !field.isStatic)
          .map((field) => ({
            name: field.name,
            type: field.type,
            value: defaultValue(field.type),
          })),
      },
      location,
      description: `Allocate ${id} with default instance-field values.`,
    });
    this.invoke(constructor, args, id, location, true);
    return { kind: "reference", objectId: id };
  }

  private validateArguments(
    method: ProgramMethod,
    args: readonly RuntimeValue[],
    location: SourceLocation,
  ) {
    if (method.parameters.length !== args.length)
      this.fail(
        `${method.name} expects ${method.parameters.length} argument(s), received ${args.length}.`,
        location,
        "invalid",
      );
    method.parameters.forEach((parameter, index) =>
      checkValue(this.program.name, parameter.type, args[index], location),
    );
  }

  private invoke(
    method: ProgramMethod,
    args: readonly RuntimeValue[],
    receiverId: string | null,
    callLocation: SourceLocation,
    constructor = false,
  ) {
    if (this.state.frames.length >= SIMULATION_LIMITS.frames)
      this.fail(
        "The call-depth limit was reached. Recursive examples must stay within 16 active frames.",
        callLocation,
        "limit",
      );
    this.validateArguments(method, args, callLocation);
    const locals: Binding[] = method.parameters.map((parameter, index) => ({
      ...parameter,
      value: args[index],
    }));
    if (receiverId)
      locals.unshift({
        name: "this",
        type: this.program.name,
        value: { kind: "reference", objectId: receiverId },
      });
    const frameId = `frame-${this.nextFrame++}`;
    this.emit({
      type: "METHOD_ENTERED",
      frame: {
        id: frameId,
        method: `${this.program.name}.${method.name}${constructor ? " (constructor)" : ""}`,
        receiverId,
        locals,
      },
      location: callLocation,
      description: `Enter ${method.name}${constructor ? " constructor" : " method"}; create a main-thread frame.`,
    });
    if (constructor && receiverId) {
      for (const field of this.program.fields.filter(
        (item) => !item.isStatic && item.initialValue !== null,
      )) {
        this.assign(
          this.access().fieldTarget(receiverId, field.name, field.location),
          field.initialValue!,
          field.location,
        );
      }
    }
    for (const statement of method.statements) {
      if (statement.kind === "return") break;
      this.execute(statement);
    }
    const explicitReturn = method.statements.find(
      (statement) => statement.kind === "return",
    );
    this.emit({
      type: "METHOD_RETURNED",
      frameId,
      location: explicitReturn?.location ?? method.end,
      description: `Return from ${method.name}; remove its frame.`,
    });
  }

  private assign(
    target: AssignmentTarget,
    value: RuntimeValue,
    location: SourceLocation,
  ) {
    if (target.binding.name === "this" || target.binding.type === "String[]")
      this.fail(
        "this and main's args binding cannot be reassigned in this subset.",
        location,
        "unsupported",
      );
    checkValue(this.program.name, target.binding.type, value, location);
    const binding = { ...target.binding, value };
    if (target.kind === "static")
      this.emit({
        type: "STATIC_ASSIGNED",
        binding,
        location,
        description: `Update shared static field ${this.program.name}.${binding.name}.`,
      });
    else if (target.kind === "field")
      this.emit({
        type: "FIELD_ASSIGNED",
        objectId: target.objectId,
        binding,
        location,
        description: `Update ${target.objectId}.${binding.name}.`,
      });
    else
      this.emit({
        type: "LOCAL_ASSIGNED",
        frameId: target.frameId,
        binding,
        location,
        description: `Assign local ${binding.name}. References point to object identities.`,
      });
  }

  private execute(statement: Exclude<Statement, { kind: "return" }>) {
    const location = statement.location;
    if (statement.kind === "declare") {
      const frame = this.access().frame(location);
      if (frame.locals.some((binding) => binding.name === statement.name))
        this.fail(
          `Local ${statement.name} is already declared in this frame.`,
          location,
          "invalid",
        );
      const value = this.evaluate(statement.expression, location);
      checkValue(this.program.name, statement.type, value, location);
      this.emit({
        type: "LOCAL_ASSIGNED",
        frameId: frame.id,
        binding: { name: statement.name, type: statement.type, value },
        location,
        description: `Declare local ${statement.name}${value.kind === "reference" ? ` → ${value.objectId}` : ""}.`,
      });
    } else if (statement.kind === "assign") {
      const target = this.access().target(statement.path, location);
      const value = this.evaluate(statement.expression, location);
      this.assign(target, value, location);
    } else if (statement.kind === "print") {
      const value = statement.expression
        ? this.access().read(statement.expression, location)
        : null;
      if (value?.kind === "reference" || value?.kind === "unavailable")
        this.fail(
          "Printing object identities or args is not modeled. Print a supported field or literal instead.",
          location,
          "unsupported",
        );
      const text =
        value === null
          ? ""
          : value.kind === "null"
            ? "null"
            : String(value.value);
      this.outputCharacters += text.length + 1;
      if (this.outputCharacters > SIMULATION_LIMITS.outputCharacters)
        this.fail(
          "The simulated-output limit was reached (20,000 characters).",
          location,
          "limit",
        );
      this.emit({
        type: "OUTPUT_WRITTEN",
        text,
        location,
        description: "Write a line to simulated program output.",
      });
    } else {
      const name = statement.path.at(-1)!;
      const method = this.program.methods.find((item) => item.name === name);
      if (!method || name === "main")
        this.fail(
          `Unsupported method call: ${statement.path.join(".")}. Only this class's non-main void methods can be called.`,
          location,
          "unsupported",
        );
      let receiverId: string | null = null;
      if (statement.path.length === 2) {
        if (statement.path[0] === this.program.name) {
          if (!method.isStatic)
            this.fail(
              `${name} requires an instance receiver.`,
              location,
              "invalid",
            );
        } else {
          receiverId = this.access().receiver(statement.path[0], location);
          if (method.isStatic)
            this.fail(
              `Call static method ${name} through ${this.program.name}.`,
              location,
              "unsupported",
            );
        }
      } else if (!method.isStatic)
        receiverId = this.access().receiver("this", location);
      this.invoke(
        method,
        statement.args.map((argument) =>
          this.access().read(argument, location),
        ),
        receiverId,
        location,
      );
    }
  }

  run() {
    for (const field of this.program.fields)
      if (field.initialValue)
        checkValue(
          this.program.name,
          field.type,
          field.initialValue,
          field.location,
        );
    this.emit({
      type: "CLASS_PREPARED",
      className: this.program.name,
      fields: this.program.fields
        .filter((field) => field.isStatic)
        .map((field) => ({
          name: field.name,
          type: field.type,
          value: defaultValue(field.type),
        })),
      location: this.program.location,
      description: `Prepare logical class state for ${this.program.name}; static fields receive defaults.`,
    });
    for (const field of this.program.fields.filter(
      (item) => item.isStatic && item.initialValue !== null,
    )) {
      const binding = {
        name: field.name,
        type: field.type,
        value: field.initialValue!,
      };
      this.emit({
        type: "STATIC_ASSIGNED",
        binding,
        location: field.location,
        description: `Initialize static field ${this.program.name}.${field.name} from its declared literal.`,
      });
    }
    this.invoke(
      this.program.methods.find((method) => method.name === "main")!,
      [{ kind: "unavailable", description: "args array omitted" }],
      null,
      this.program.methods.find((method) => method.name === "main")!.location,
    );
  }
}
