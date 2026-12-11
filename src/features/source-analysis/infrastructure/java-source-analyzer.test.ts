import { describe, expect, it } from "vitest";
import { STARTER_SOURCE } from "@/lib/constants/starter-source";
import { javaSourceAnalyzer, MAX_SOURCE_LENGTH } from "./java-source-analyzer";

const analyze = javaSourceAnalyzer.analyze;

describe("Java declaration analysis", () => {
  it("separates declarations and source literals from later runtime assignments", async () => {
    const result = await analyze(STARTER_SOURCE);
    expect(result.status).toBe("ready");
    expect(result.classes[0].name).toBe("Student");
    expect(result.classes[0].fields).toMatchObject([
      {
        name: "university",
        type: "String",
        isStatic: true,
        initializer: {
          kind: "literal",
          literalKind: "string",
          source: '"UCSC"',
        },
        location: { line: 2 },
      },
      {
        name: "name",
        type: "String",
        isStatic: false,
        initializer: { kind: "none" },
      },
    ]);
    expect(result.classes[0].callables).toMatchObject([
      { kind: "constructor", signature: "Student(String name)" },
      {
        kind: "method",
        signature: "static void main(String[] args)",
        isStatic: true,
      },
    ]);
  });

  it("tracks renamed classes, field modifiers, types, multiple declarators, and overloaded methods", async () => {
    const result = await analyze(
      `class Person { private static final int a = 1, b = -2; String label; Person() {} int count(int x) {return x;} int count() {return 0;} }`,
    );
    expect(result.status).toBe("ready");
    expect(result.classes[0].name).toBe("Person");
    expect(result.classes[0].fields).toMatchObject([
      { name: "a", isStatic: true },
      {
        name: "b",
        isStatic: true,
        initializer: { kind: "literal", source: "-2" },
      },
      { name: "label", isStatic: false },
    ]);
    expect(result.classes[0].callables.map((item) => item.signature)).toEqual([
      "Person()",
      "int count(int x)",
      "int count()",
    ]);
  });

  it("does not mistake comments, strings, or method locals for declarations", async () => {
    const result = await analyze(
      `/* class Fake { static int nope; } */ class Actual { String text = "class Fake { int bad; }"; void f() { int local = 2; } }`,
    );
    expect(result.classes.map((item) => item.name)).toEqual(["Actual"]);
    expect(result.classes[0].fields.map((item) => item.name)).toEqual(["text"]);
  });

  it.each([
    ["42", "number"],
    ["-2", "number"],
    ["+7", "number"],
    ["0xFF", "number"],
    ["12L", "number"],
    ["1.5f", "number"],
    ["true", "boolean"],
    ["null", "null"],
    ["'x'", "character"],
    ['"escaped\\\"text"', "string"],
  ])(
    "recognizes literal source %s without evaluating it",
    async (literal, kind) => {
      const result = await analyze(`class A { Object value = ${literal}; }`);
      expect(result.classes[0].fields[0].initializer).toEqual({
        kind: "literal",
        literalKind: kind,
        source: literal,
      });
    },
  );

  it.each(["1 + 2", "create()", 'new Student("Alice")', "(42)", "{1, 2}"])(
    "reports unsupported initializer %s instead of inventing a value",
    async (expression) => {
      const result = await analyze(
        `class Student { int value = ${expression}; }`,
      );
      expect(result.status).toBe("partial");
      expect(result.classes[0].fields[0].initializer).toEqual({
        kind: "unsupported",
        source: expression,
      });
      expect(
        result.diagnostics.some(
          (item) => item.code === "unsupported-initializer",
        ),
      ).toBe(true);
    },
  );

  it("keeps top-level members separate from nested/local classes", async () => {
    const result = await analyze(
      `class Outer { int own; class Inner { static int hidden; } void f() { class Local { int hidden; } } }`,
    );
    expect(result.classes.map((item) => item.name)).toEqual(["Outer"]);
    expect(result.classes[0].fields.map((item) => item.name)).toEqual(["own"]);
    expect(result.diagnostics.some((item) => item.code === "nested-type")).toBe(
      true,
    );
  });

  it("does not collect fields from an anonymous class inside a field initializer", async () => {
    const result = await analyze(
      "class A { Object own = new Object() { int hidden; }; }",
    );
    expect(result.classes[0].fields.map((item) => item.name)).toEqual(["own"]);
    expect(result.classes[0].fields[0].initializer.kind).toBe("unsupported");
  });

  it("warns about unsupported constructs while preserving useful declarations", async () => {
    const result = await analyze(`import java.util.List;
class Example<T> extends Parent { List<String> names; int[] a; int b[]; void work() { for(int i=0;i<2;i++) {} Runnable r = () -> {}; } }`);
    expect(result.status).toBe("partial");
    expect(result.classes[0].fields.map((item) => item.type)).toEqual([
      "List<String>",
      "int[]",
      "int[]",
    ]);
    expect(result.diagnostics.map((item) => item.code)).toEqual(
      expect.arrayContaining([
        "unsupported-importDeclaration",
        "unsupported-typeParameters",
        "unsupported-classExtends",
        "unsupported-typeArguments",
        "array-field",
        "unsupported-basicForStatement",
        "unsupported-lambdaExpression",
      ]),
    );
  });

  it.each(["interface A {}", "enum A { ONE }", "record A(int value) {}"])(
    "does not pretend %s is an ordinary class",
    async (source) => {
      const result = await analyze(source);
      expect(result.classes).toEqual([]);
      expect(result.status).toBe("partial");
      expect(result.diagnostics.length).toBeGreaterThan(0);
    },
  );

  it("summarizes multiple classes independently and reports the scope limitation", async () => {
    const result = await analyze(
      "class A { int first; } class B { static int second; }",
    );
    expect(result.classes.map((item) => item.name)).toEqual(["A", "B"]);
    expect(
      result.diagnostics.some((item) => item.code === "multiple-classes"),
    ).toBe(true);
  });

  it.each([
    "class A {",
    "class A { int x = ; }",
    'class A { String s = "unterminated; }',
  ])(
    "reports invalid/incomplete source without stale declarations or parser internals",
    async (source) => {
      const result = await analyze(source);
      expect(result.status).toBe("invalid");
      expect(result.classes).toEqual([]);
      expect(result.diagnostics[0].location?.line).toBeGreaterThan(0);
      expect(result.diagnostics[0].message).not.toMatch(
        /panda|ruleStack|Error:/,
      );
    },
  );

  it("handles empty input, comment-only input, and the documented size limit", async () => {
    expect((await analyze(" \n")).status).toBe("empty");
    expect((await analyze("// no classes")).classes).toEqual([]);
    expect(
      (await analyze(" ".repeat(MAX_SOURCE_LENGTH) + "class A {}"))
        .diagnostics[0].code,
    ).toBe("source-too-large");
  });
});
