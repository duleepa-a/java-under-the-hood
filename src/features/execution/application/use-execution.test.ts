import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  EMPTY_MEMORY,
  type ExecutionAdapter,
  type SimulationResult,
} from "../domain/execution";
import { useExecution } from "./use-execution";
import { INITIAL_TIMELINE, timelineReducer } from "./timeline-state";

const RESULT: SimulationResult = {
  status: "complete",
  diagnostics: [],
  steps: Array.from({ length: 4 }, () => ({
    event: null,
    state: EMPTY_MEMORY,
  })),
};
afterEach(() => vi.useRealTimers());

describe("execution timeline", () => {
  it("bounds seeking and stepping, pauses on manual selection, and stops at the end", () => {
    let state = timelineReducer(INITIAL_TIMELINE, {
      type: "complete",
      result: RESULT,
    });
    expect(timelineReducer(state, { type: "seek", index: -10 }).index).toBe(0);
    expect(timelineReducer(state, { type: "seek", index: 20 }).index).toBe(3);
    expect(timelineReducer(state, { type: "tick" }).index).toBe(0);
    state = timelineReducer(state, { type: "play" });
    state = timelineReducer(state, { type: "tick" });
    expect(state.index).toBe(1);
    expect(timelineReducer(state, { type: "seek", index: 2 }).playing).toBe(
      false,
    );
    state = timelineReducer(timelineReducer(state, { type: "tick" }), {
      type: "tick",
    });
    expect(state.index).toBe(3);
    expect(state.playing).toBe(false);
    expect(timelineReducer(state, { type: "play" }).playing).toBe(false);
  });

  it("records current source only when Run is requested, then plays at the chosen speed", async () => {
    vi.useFakeTimers();
    const simulate = vi.fn(async () => RESULT);
    const adapter = { simulate };
    const { result, rerender } = renderHook(
      ({ source }) => useExecution(source, adapter),
      { initialProps: { source: "first source" } },
    );
    expect(simulate).not.toHaveBeenCalled();
    await act(() => result.current.run());
    expect(simulate).toHaveBeenCalledExactlyOnceWith("first source");
    expect(result.current.index).toBe(0);
    expect(result.current.canBack).toBe(false);
    expect(result.current.canForward).toBe(true);
    act(() => {
      result.current.setSpeed(2);
      result.current.togglePlay();
    });
    await act(() => vi.advanceTimersByTimeAsync(500));
    expect(result.current.index).toBe(1);
    act(() => result.current.pause());
    rerender({ source: "edited" });
    expect(result.current.stale).toBe(true);
    expect(result.current.playing).toBe(false);
    expect(result.current.result).toEqual(RESULT);
    await act(() => vi.advanceTimersByTimeAsync(2000));
    expect(result.current.index).toBe(1);
    act(() => result.current.reset());
    expect(result.current.result).toBeNull();
    expect(result.current.source).toBeNull();
  });

  it("ignores asynchronous results after reset or a newer run", async () => {
    let finish: (value: SimulationResult) => void = () => {};
    const pending = new Promise<SimulationResult>((resolve) => {
      finish = resolve;
    });
    const adapter: ExecutionAdapter = {
      simulate: vi.fn().mockReturnValueOnce(pending).mockResolvedValue(RESULT),
    };
    const { result } = renderHook(() => useExecution("source", adapter));
    let firstRun: Promise<void>;
    act(() => {
      firstRun = result.current.run();
    });
    expect(result.current.running).toBe(true);
    act(() => result.current.reset());
    await act(() => result.current.run());
    await act(async () => {
      finish({ status: "blocked", steps: [], diagnostics: [] });
      await firstRun;
    });
    expect(result.current.result).toEqual(RESULT);
  });

  it("reports adapter failure without exposing internals", async () => {
    const adapter: ExecutionAdapter = {
      simulate: async () => {
        throw new Error("private detail");
      },
    };
    const { result } = renderHook(() => useExecution("source", adapter));
    await act(() => result.current.run());
    expect(result.current.result?.status).toBe("blocked");
    expect(result.current.result?.diagnostics[0].message).not.toContain(
      "private",
    );
  });
});
