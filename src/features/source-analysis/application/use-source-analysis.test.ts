import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { SourceAnalysis, SourceAnalyzer } from "../domain/source-analysis";
import { ANALYSIS_DELAY_MS, useSourceAnalysis } from "./use-source-analysis";

const EMPTY_RESULT: SourceAnalysis = {
  status: "empty",
  classes: [],
  diagnostics: [],
};
afterEach(() => vi.useRealTimers());

describe("debounced source analysis", () => {
  it("analyzes only the latest edit and hides stale results immediately", async () => {
    vi.useFakeTimers();
    const analyze = vi.fn(async () => EMPTY_RESULT);
    const analyzer: SourceAnalyzer = { analyze };
    const { result, rerender } = renderHook(
      ({ source }) => useSourceAnalysis(source, analyzer),
      { initialProps: { source: "first" } },
    );
    expect(result.current.pending).toBe(true);
    rerender({ source: "second" });
    await act(() => vi.advanceTimersByTimeAsync(ANALYSIS_DELAY_MS - 1));
    expect(analyze).not.toHaveBeenCalled();
    await act(() => vi.advanceTimersByTimeAsync(1));
    expect(analyze).toHaveBeenCalledExactlyOnceWith("second");
    expect(result.current.result).toEqual(EMPTY_RESULT);
    rerender({ source: "third" });
    expect(result.current.pending).toBe(true);
    expect(result.current.result).toBeNull();
  });

  it("ignores late asynchronous results from an earlier source revision", async () => {
    vi.useFakeTimers();
    let finishOld: (value: SourceAnalysis) => void = () => {
      throw new Error("Old request not started");
    };
    const oldRequest = new Promise<SourceAnalysis>((resolve) => {
      finishOld = resolve;
    });
    const analyzer: SourceAnalyzer = {
      analyze: vi
        .fn()
        .mockReturnValueOnce(oldRequest)
        .mockResolvedValueOnce(EMPTY_RESULT),
    };
    const { result, rerender } = renderHook(
      ({ source }) => useSourceAnalysis(source, analyzer),
      { initialProps: { source: "old" } },
    );
    await act(() => vi.advanceTimersByTimeAsync(ANALYSIS_DELAY_MS));
    rerender({ source: "new" });
    await act(() => vi.advanceTimersByTimeAsync(ANALYSIS_DELAY_MS));
    await act(async () =>
      finishOld({ status: "invalid", classes: [], diagnostics: [] }),
    );
    expect(result.current.result).toEqual(EMPTY_RESULT);
  });

  it("cancels queued analysis on unmount and handles adapter load failures", async () => {
    vi.useFakeTimers();
    const analyze = vi.fn(async (): Promise<SourceAnalysis> => {
      throw new Error("private stack detail");
    });
    const analyzer = { analyze };
    const cancelled = renderHook(() => useSourceAnalysis("source", analyzer));
    cancelled.unmount();
    await act(() => vi.advanceTimersByTimeAsync(ANALYSIS_DELAY_MS));
    expect(analyze).not.toHaveBeenCalled();
    const { result } = renderHook(() => useSourceAnalysis("source", analyzer));
    await act(() => vi.advanceTimersByTimeAsync(ANALYSIS_DELAY_MS));
    expect(result.current.result?.diagnostics[0].code).toBe(
      "analysis-unavailable",
    );
    expect(result.current.result?.diagnostics[0].message).not.toContain(
      "private",
    );
  });
});
