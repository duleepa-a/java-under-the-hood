import { describe, expect, it } from "vitest";
import { STARTER_SOURCE } from "@/lib/constants/starter-source";
import { javaSimulator } from "./java-simulator";
import { SIMULATION_LIMITS } from "./simulation-engine";
import type { MemoryState, SimulationResult } from "../domain/execution";

const simulate = javaSimulator.simulate;
function last(result: SimulationResult): MemoryState {
  return result.steps.at(-1)!.state;
}
function program(body: string, members = ""): string {
  return `class Example { ${members} public static void main(String[] args) { ${body} } }`;
}

describe("deterministic Java learning simulator", () => {
  it("records the starter's objects, constructor frames, references, and static update in order", async () => {
    const result = await simulate(STARTER_SOURCE);
    expect(result.diagnostics).toEqual([]);
    expect(result.status).toBe("complete");
    expect(result.steps[0].state.heap).toEqual([]);
    expect(last(result).heap).toMatchObject([
      {
        id: "Student #1",
        fields: [{ name: "name", value: { kind: "string", value: "Alice" } }],
      },
      {
        id: "Student #2",
        fields: [{ name: "name", value: { kind: "string", value: "Bob" } }],
      },
    ]);
    expect(last(result).staticFields).toMatchObject([
      { name: "university", value: { kind: "string", value: "MIT" } },
    ]);
    expect(last(result).frames).toEqual([]);
    expect(result.steps.some((step) => step.state.frames.length === 2)).toBe(
      true,
    );
    const mainAfterAllocation = result.steps.find(
      (step) =>
        step.event?.type === "LOCAL_ASSIGNED" &&
        step.event.binding.name === "s1",
    );
    expect(
      mainAfterAllocation?.state.frames[0].locals.find(
        (binding) => binding.name === "s1",
      )?.value,
    ).toEqual({ kind: "reference", objectId: "Student #1" });
    expect(
      result.steps
        .filter((step) => step.event?.type === "STATIC_ASSIGNED")
        .map((step) => step.event?.location.line),
    ).toEqual([2, 14]);
    expect(await simulate(STARTER_SOURCE)).toEqual(result);
  });

  it("keeps earlier states immutable and applies defaults before declared initializers", async () => {
    const result = await simulate(
      program(
        "Example e = new Example(); e.count = 9;",
        "int count = 3; boolean active; String label;",
      ),
    );
    expect(result.status).toBe("complete");
    const allocation = result.steps.find(
      (step) => step.event?.type === "OBJECT_ALLOCATED",
    )!;
    expect(
      allocation.state.heap[0].fields.map((binding) => binding.value),
    ).toEqual([
      { kind: "int", value: 0 },
      { kind: "boolean", value: false },
      { kind: "null" },
    ]);
    expect(last(result).heap[0].fields[0].value).toEqual({
      kind: "int",
      value: 9,
    });
    expect(result.steps[0].state.frames).toEqual([]);
    expect(allocation.state.heap[0].fields[0].value).toEqual({
      kind: "int",
      value: 0,
    });
  });

  it("models aliasing, null, reassignment, and shared static state without duplicating objects", async () => {
    const result = await simulate(
      program(
        'Example first = new Example(); Example second = first; second.name = "shared"; first = null; second = null; Example.count = 2;',
        "String name; static int count = 1;",
      ),
    );
    expect(result.status).toBe("complete");
    expect(last(result).heap).toHaveLength(1);
    expect(last(result).heap[0].fields[0].value).toEqual({
      kind: "string",
      value: "shared",
    });
    const aliased = result.steps.find(
      (step) =>
        step.event?.type === "LOCAL_ASSIGNED" &&
        step.event.binding.name === "second",
    )!;
    expect(
      aliased.state.frames[0].locals
        .filter((binding) => ["first", "second"].includes(binding.name))
        .map((binding) => binding.value),
    ).toEqual([
      { kind: "reference", objectId: "Example #1" },
      { kind: "reference", objectId: "Example #1" },
    ]);
    expect(last(result).staticFields[0].value).toEqual({
      kind: "int",
      value: 2,
    });
  });

  it("calls instance/static void methods with value parameters, field reads, shadowing, and early return", async () => {
    const result = await simulate(
      program(
        'Example e = new Example(); e.rename("Alice"); Example.mark(true); System.out.println(e.name); System.out.println(Example.ready);',
        "String name; static boolean ready; void rename(String name) { this.name = name; return; } static void mark(boolean value) { ready = value; }",
      ),
    );
    expect(result.diagnostics).toEqual([]);
    expect(result.status).toBe("complete");
    expect(last(result).output).toEqual(["Alice", "true"]);
    const enter = result.steps.find(
      (step) =>
        step.event?.type === "METHOD_ENTERED" &&
        step.event.frame.method === "Example.rename",
    )!;
    expect(enter.state.frames.at(-1)?.locals).toMatchObject([
      { name: "this", value: { kind: "reference" } },
      { name: "name", value: { kind: "string", value: "Alice" } },
    ]);
  });

  it("records output per step, including blank lines, escaped strings and int boundaries", async () => {
    const result = await simulate(
      program(
        'int n = -2147483648; System.out.println(n); System.out.println("a\\n\\\"b"); System.out.println(); System.out.println(null);',
      ),
    );
    expect(result.status).toBe("complete");
    expect(last(result).output).toEqual(["-2147483648", 'a\n"b', "", "null"]);
    expect(
      result.steps.find((step) => step.event?.type === "OUTPUT_WRITTEN")?.state
        .output,
    ).toEqual(["-2147483648"]);
  });

  it.each([
    ["while (true) {}", ""],
    ["if (true) {}", ""],
    ["{ int x=1; }", ""],
    ["int x = 1 + 2;", ""],
    ["int x;", ""],
    ["long x = 1L;", ""],
    ["int[] a = new int[1];", ""],
    ["System.exit(0);", ""],
    ["int x = unknown();", ""],
    ["Example e = new Other();", ""],
    ["", "int x = helper(); void helper() {}"],
    ["", "int number() { return 1; }"],
    ["", "void f() {} void f(int x) {}"],
    ["", "class Nested {}"],
    ["", "final int x = 1;"],
    ["", "static { }"],
    ["", "Example() { super(); }"],
    ["int x = 2147483648;", ""],
    ["int x = 0xFF;", ""],
    ["Example e = new Example(new Example());", ""],
  ])(
    "blocks unsupported syntax before recording any state: %s %s",
    async (body, members) => {
      const result = await simulate(program(body, members));
      expect(result.status).toBe("blocked");
      expect(result.steps).toEqual([]);
      expect(result.diagnostics[0].message.length).toBeGreaterThan(0);
    },
  );

  it.each([
    "",
    "class Broken {",
    "class A {}",
    "class A {} class B {}",
    "import java.util.List; class A {}",
    "interface A {}",
  ])("blocks invalid or out-of-scope programs: %s", async (source) => {
    const result = await simulate(source);
    expect(result.status).toBe("blocked");
    expect(result.steps).toEqual([]);
  });

  it.each([
    ['Example e = null; e.name = "x";', "String name;", /null/],
    ['int n = "wrong";', "", /cannot be assigned/],
    ["missing = 1;", "", /Unknown/],
    ["int n = 1; int n = 2;", "", /already declared/],
    ["Example e = new Example();", "Example(int n) {}", /expects 1/],
    [
      "Example e = new Example(); Example.rename();",
      "void rename() {}",
      /instance receiver/,
    ],
    ["System.out.println(args);", "", /args array/],
    [
      "Example e = new Example(); System.out.println(e);",
      "",
      /Printing object/,
    ],
  ])(
    "reports a failed run honestly with its valid prefix: %s",
    async (body, members, message) => {
      const result = await simulate(program(body, members));
      expect(result.status).toBe("error");
      expect(result.diagnostics[0].message).toMatch(message);
      expect(result.steps.length).toBeGreaterThan(1);
    },
  );

  it("bounds recursive calls, object allocations, source size, steps, and output", async () => {
    const recursion = await simulate(
      program("loop();", "static void loop() { loop(); }"),
    );
    expect(recursion.status).toBe("error");
    expect(recursion.diagnostics[0].kind).toBe("limit");
    expect(last(recursion).frames.length).toBeLessThanOrEqual(
      SIMULATION_LIMITS.frames,
    );
    const allocations = await simulate(
      program(
        Array.from(
          { length: 65 },
          (_, i) => `Example item${i} = new Example();`,
        ).join(""),
      ),
    );
    expect(allocations.diagnostics[0].kind).toBe("limit");
    expect(last(allocations).heap).toHaveLength(64);
    expect((await simulate(" ".repeat(50_001))).diagnostics[0].kind).toBe(
      "invalid",
    );
    const oversized = await simulate(program(" ".repeat(50_001)));
    expect(oversized.diagnostics[0].kind).toBe("limit");
    const steps = await simulate(program("int n = 0;" + "n = 1;".repeat(650)));
    expect(steps.diagnostics[0].kind).toBe("limit");
    expect(steps.steps.length).toBeLessThanOrEqual(600);
    const output = await simulate(
      program(`System.out.println("${"x".repeat(20_001)}");`),
    );
    expect(output.diagnostics[0].kind).toBe("limit");
  });
});
