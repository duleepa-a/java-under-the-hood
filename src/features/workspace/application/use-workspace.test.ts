import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { STARTER_SOURCE } from "@/lib/constants/starter-source";
import { useWorkspace } from "./use-workspace";

describe("workspace preview state", () => {
  it("clears selection when changing region or hiding samples", () => {
    const { result } = renderHook(useWorkspace);
    act(() => result.current.setSelectedId("student-1"));
    act(() => result.current.selectTab("stack"));
    expect(result.current.activeTab).toBe("stack");
    expect(result.current.selectedId).toBeNull();
    act(() => result.current.setSelectedId("main-frame"));
    act(() => result.current.toggleSamples());
    expect(result.current.showSamples).toBe(false);
    expect(result.current.selectedId).toBeNull();
  });

  it("resets the preview without discarding edited source", () => {
    const { result } = renderHook(useWorkspace);
    act(() => {
      result.current.setSource("class MyExample {}");
      result.current.selectTab("class-data");
      result.current.toggleSamples();
    });
    act(() => result.current.resetPreview());
    expect(result.current.source).toBe("class MyExample {}");
    expect(result.current.isEdited).toBe(true);
    expect(result.current.activeTab).toBe("heap");
    expect(result.current.showSamples).toBe(true);
    expect(result.current.selectedId).toBeNull();
    act(() => result.current.setSource(STARTER_SOURCE));
    expect(result.current.isEdited).toBe(false);
  });
});
