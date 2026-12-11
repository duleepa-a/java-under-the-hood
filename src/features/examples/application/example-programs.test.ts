import { describe, expect, it } from "vitest";
import { javaSimulator } from "@/features/execution/infrastructure/java-simulator";
import { javaSourceAnalyzer } from "@/features/source-analysis/infrastructure/java-source-analyzer";
import { EXAMPLE_PROGRAMS } from "./example-programs";

const OUTPUTS: Record<string, readonly string[]> = {
  student: [],
  static: ["UCSC", "MIT"],
  constructor: ["Java basics"],
  method: ["true"],
  alias: ["Shared"],
};

describe("teaching examples", () => {
  it.each(
    EXAMPLE_PROGRAMS.filter((example) => example.availability === "Supported"),
  )(
    "records $id with the expected output and intact source declarations",
    async (example) => {
      const result = await javaSimulator.simulate(example.source);
      expect(result.status).toBe("complete");
      expect(result.diagnostics).toEqual([]);
      expect(result.steps.at(-1)?.state.output).toEqual(OUTPUTS[example.id]);
      const analysis = await javaSourceAnalyzer.analyze(example.source);
      expect(analysis.status).toBe("ready");
      expect(analysis.classes[0].name + ".java").toBe(example.fileName);
    },
  );

  it("blocks the labelled arrays limitation without inventing runtime state", async () => {
    const example = EXAMPLE_PROGRAMS.find((item) => item.id === "arrays")!;
    const result = await javaSimulator.simulate(example.source);
    expect(example.availability).toBe("Unsupported");
    expect(result.status).toBe("blocked");
    expect(result.steps).toEqual([]);
    expect(result.diagnostics[0]).toMatchObject({
      kind: "unsupported",
      location: { line: 3 },
    });
    const analysis = await javaSourceAnalyzer.analyze(example.source);
    expect(analysis.classes[0].name).toBe("ArrayExample");
  });

  it("keeps only the valid prefix for the null-access lesson", async () => {
    const example = EXAMPLE_PROGRAMS.find((item) => item.id === "null-access")!;
    const result = await javaSimulator.simulate(example.source);
    expect(example.availability).toBe("Stops early");
    expect(result.status).toBe("error");
    expect(result.diagnostics[0]).toMatchObject({
      kind: "runtime",
      location: { line: 6 },
    });
    expect(result.steps.at(-1)?.state.output).toEqual([]);
    expect(result.steps.at(-1)?.state.frames[0].locals).toContainEqual({
      name: "missing",
      type: "NullAccess",
      value: { kind: "null" },
    });
  });
});
