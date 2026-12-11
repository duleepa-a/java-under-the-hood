import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Workspace } from "./workspace";

// Monaco needs a real browser. Keep these tests focused on workspace coordination.
vi.mock("@/components/editor/editor-panel", () => ({
  EditorPanel: ({
    source,
    onChange,
  }: {
    source: string;
    onChange: (source: string) => void;
  }) => (
    <textarea
      aria-label="Java source code"
      value={source}
      onChange={(event) => onChange(event.target.value)}
    />
  ),
}));

describe("frontend workspace", () => {
  it("clearly labels samples and keeps execution unavailable", () => {
    render(<Workspace />);
    expect(screen.getByText("Simulation")).toBeVisible();
    expect(screen.getByText(/Illustrative samples only/)).toBeVisible();
    expect(screen.getByRole("button", { name: /Run/ })).toBeDisabled();
    expect(screen.getByRole("button", { name: /Step back/ })).toBeDisabled();
    expect(screen.getByRole("button", { name: /Step forward/ })).toBeDisabled();
    expect(
      screen.getByRole("button", { name: /Play or pause/ }),
    ).toBeDisabled();
    expect(screen.getByLabelText(/Playback speed/)).toBeDisabled();
  });

  it("supports selection, keyboard tab navigation, and clearing stale selection", async () => {
    const user = userEvent.setup();
    render(<Workspace />);
    await user.click(
      screen.getByRole("button", { name: "Inspect Student Object #1" }),
    );
    expect(screen.getByText(/An illustrative Student instance/)).toBeVisible();
    await user.click(screen.getByRole("tab", { name: "Heap" }));
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Stack" })).toHaveFocus();
    expect(screen.getByRole("tab", { name: "Stack" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(screen.getByText(/Select a sample object/)).toBeVisible();
    expect(
      within(screen.getByRole("tabpanel")).getByText("Student.main"),
    ).toBeVisible();
    await user.keyboard("{End}");
    expect(screen.getByRole("tab", { name: "Class Data" })).toHaveFocus();
    expect(screen.getByText("university")).toBeVisible();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Heap" })).toHaveFocus();
    await user.keyboard("{ArrowLeft}");
    expect(screen.getByRole("tab", { name: "Class Data" })).toHaveFocus();
    await user.keyboard("{Home}");
    expect(screen.getByRole("tab", { name: "Heap" })).toHaveFocus();
  });

  it("shows empty samples and resets the preview while preserving source", async () => {
    const user = userEvent.setup();
    render(<Workspace />);
    await user.clear(screen.getByRole("textbox", { name: "Java source code" }));
    expect(screen.getByText(/Source edited/)).toBeVisible();
    expect(screen.getByText(/Your editor is empty/)).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Hide samples" }));
    expect(screen.getByText("No memory state to display")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Reset preview" }));
    expect(
      screen.getByRole("button", { name: "Inspect Student Object #1" }),
    ).toBeVisible();
    expect(screen.getByRole("textbox")).toHaveValue("");
  });

  it("collapses diagnostics and clears an inspected item", async () => {
    const user = userEvent.setup();
    render(<Workspace />);
    await user.click(
      screen.getByRole("button", { name: "Inspect Student Object #2" }),
    );
    await user.click(screen.getByRole("button", { name: "Clear selection" }));
    expect(screen.getByText(/Select a sample object/)).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Collapse output" }));
    expect(screen.queryByText(/No program output/)).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Expand output" }));
    expect(screen.getByText(/No program output/)).toBeVisible();
  });
});
