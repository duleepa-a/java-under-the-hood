import { describe, expect, it } from "vitest";
import {
  EMPTY_MEMORY,
  type ExecutionEvent,
  type MemoryState,
} from "@/features/execution/domain/execution";
import { stackReferences, incomingReferences } from "./recorded-references";
import {
  findBinding,
  isBindingSelected,
  selectedTargetId,
  type MemorySelection,
} from "./runtime-selection";
import { inspectMemory } from "./inspection";
import {
  affectedFrameId,
  affectedObjectId,
  bindingChange,
} from "./event-focus";

const STATE: MemoryState = {
  className: "Demo",
  output: [],
  heap: [
    {
      id: "Demo #1",
      className: "Demo",
      fields: [
        {
          name: "name",
          type: "String",
          value: { kind: "string", value: "Alice" },
        },
        {
          name: "next",
          type: "Demo",
          value: { kind: "reference", objectId: "Demo #1" },
        },
      ],
    },
  ],
  staticFields: [
    {
      name: "root",
      type: "Demo",
      value: { kind: "reference", objectId: "Demo #1" },
    },
  ],
  frames: [
    {
      id: "frame-1",
      method: "Demo.main",
      receiverId: null,
      locals: [
        {
          name: "first",
          type: "Demo",
          value: { kind: "reference", objectId: "Demo #1" },
        },
        {
          name: "second",
          type: "Demo",
          value: { kind: "reference", objectId: "Demo #1" },
        },
        { name: "none", type: "Demo", value: { kind: "null" } },
        {
          name: "args",
          type: "String[]",
          value: { kind: "unavailable", description: "args omitted" },
        },
      ],
    },
    {
      id: "frame-2",
      method: "Demo.rename",
      receiverId: "Demo #1",
      locals: [
        {
          name: "this",
          type: "Demo",
          value: { kind: "reference", objectId: "Demo #1" },
        },
        { name: "first", type: "int", value: { kind: "int", value: 2 } },
      ],
    },
  ],
};

describe("recorded memory presentation", () => {
  it("keeps aliases as distinct reference edges to one recorded object, active invocation first", () => {
    const references = stackReferences(STATE);
    expect(references.map((reference) => reference.id)).toEqual([
      "frame-2:this",
      "frame-1:first",
      "frame-1:second",
    ]);
    expect(new Set(references.map((reference) => reference.targetId))).toEqual(
      new Set(["Demo #1"]),
    );
    expect(STATE.heap).toHaveLength(1);
    expect(
      references.some((reference) => ["none", "args"].includes(reference.name)),
    ).toBe(false);
  });

  it("does not invent target objects or arrows when a reference target is absent", () => {
    expect(stackReferences({ ...STATE, heap: [] })).toEqual([]);
    expect(stackReferences({ ...STATE, frames: [] })).toEqual([]);
  });

  it("reports direct incoming locals, fields, and static bindings without treating them as extra objects", () => {
    expect(
      incomingReferences(STATE, "Demo #1").map(
        (reference) => reference.owner.kind,
      ),
    ).toEqual(["local", "local", "local", "field", "static"]);
    const details = inspectMemory(
      {
        ...STATE,
        frames: [],
        staticFields: [],
        heap: [{ ...STATE.heap[0], fields: [] }],
      },
      { kind: "object", objectId: "Demo #1" },
    );
    expect(
      details?.facts.find((fact) => fact.label === "Direct recorded references")
        ?.value,
    ).toContain("not a garbage-collection result");
  });

  it("resolves same-named bindings by owner and keeps reference selection separate from its target", () => {
    const selected: MemorySelection = {
      kind: "binding",
      owner: { kind: "local", frameId: "frame-1" },
      name: "first",
    };
    expect(
      isBindingSelected(
        selected,
        { kind: "local", frameId: "frame-2" },
        "first",
      ),
    ).toBe(false);
    expect(
      findBinding(STATE, { kind: "local", frameId: "frame-2" }, "first")?.value,
    ).toEqual({ kind: "int", value: 2 });
    expect(selectedTargetId(STATE, selected)).toBe("Demo #1");
    expect(
      isBindingSelected(
        { kind: "object", objectId: "Demo #1" },
        { kind: "local", frameId: "frame-1" },
        "first",
      ),
    ).toBe(false);
    expect(inspectMemory(STATE, selected)?.description).toContain(
      "not another heap object",
    );
  });

  it("refreshes inspected values from each snapshot and marks absent items unavailable", () => {
    const selected: MemorySelection = {
      kind: "binding",
      owner: { kind: "field", objectId: "Demo #1" },
      name: "name",
    };
    const changed: MemoryState = {
      ...STATE,
      heap: [
        {
          ...STATE.heap[0],
          fields: [
            {
              name: "name",
              type: "String",
              value: { kind: "string", value: "Bob" },
            },
          ],
        },
      ],
    };
    expect(
      inspectMemory(STATE, selected)?.facts.find(
        (fact) => fact.label === "Recorded value",
      )?.value,
    ).toBe('"Alice"');
    expect(
      inspectMemory(changed, selected)?.facts.find(
        (fact) => fact.label === "Recorded value",
      )?.value,
    ).toBe('"Bob"');
    expect(inspectMemory(EMPTY_MEMORY, selected)).toBeNull();
    expect(
      inspectMemory(
        { ...STATE, frames: [] },
        { kind: "frame", frameId: "frame-2" },
      ),
    ).toBeNull();
    expect(
      inspectMemory(EMPTY_MEMORY, { kind: "object", objectId: "Demo #1" }),
    ).toBeNull();
  });

  it("explains null, omitted inputs, inline strings, and logical shared static state", () => {
    expect(
      inspectMemory(STATE, {
        kind: "binding",
        owner: { kind: "local", frameId: "frame-1" },
        name: "none",
      })?.description,
    ).toContain("No reference edge");
    expect(
      inspectMemory(STATE, {
        kind: "binding",
        owner: { kind: "local", frameId: "frame-1" },
        name: "args",
      })?.description,
    ).toContain("not modeled");
    expect(
      inspectMemory(STATE, {
        kind: "binding",
        owner: { kind: "field", objectId: "Demo #1" },
        name: "name",
      })?.description,
    ).toContain("shown inline");
    expect(
      inspectMemory(STATE, {
        kind: "binding",
        owner: { kind: "static" },
        name: "root",
      })?.description,
    ).toContain("not a physical memory segment");
  });

  it("targets field feedback by object identity, leaving other owners untouched", () => {
    const event: ExecutionEvent = {
      type: "FIELD_ASSIGNED",
      objectId: "Demo #1",
      binding: STATE.heap[0].fields[0],
      location: { line: 7, column: 1 },
      description: "Update name",
    };
    expect(affectedObjectId(event)).toBe("Demo #1");
    expect(
      bindingChange(event, { kind: "field", objectId: "Demo #1" }, "name"),
    ).toBe("Changed");
    expect(
      bindingChange(event, { kind: "field", objectId: "Demo #2" }, "name"),
    ).toBeNull();
    expect(
      bindingChange(event, { kind: "local", frameId: "frame-1" }, "name"),
    ).toBeNull();
    expect(bindingChange(event, { kind: "static" }, "name")).toBeNull();
  });

  it("distinguishes preparation, entered-frame bindings, and a returned frame that no longer exists", () => {
    const prepared: ExecutionEvent = {
      type: "CLASS_PREPARED",
      className: "Demo",
      fields: STATE.staticFields,
      location: { line: 1, column: 1 },
      description: "Prepare",
    };
    const entered: ExecutionEvent = {
      type: "METHOD_ENTERED",
      frame: STATE.frames[1],
      location: { line: 4, column: 1 },
      description: "Enter",
    };
    const returned: ExecutionEvent = {
      type: "METHOD_RETURNED",
      frameId: "frame-2",
      location: { line: 9, column: 1 },
      description: "Return",
    };
    expect(bindingChange(prepared, { kind: "static" }, "root")).toBe(
      "Defaulted",
    );
    expect(
      bindingChange(entered, { kind: "local", frameId: "frame-2" }, "this"),
    ).toBe("Bound");
    expect(affectedFrameId(returned)).toBe("frame-2");
    expect(affectedObjectId(returned)).toBeNull();
    expect(
      bindingChange(returned, { kind: "local", frameId: "frame-2" }, "this"),
    ).toBeNull();
  });
});
