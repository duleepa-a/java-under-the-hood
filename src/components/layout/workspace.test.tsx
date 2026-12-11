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
  it("updates live declarations and reports invalid source without altering heap samples", async () => {
    const user = userEvent.setup();
    render(<Workspace />);
    const editor = screen.getByRole("textbox", { name: "Java source code" });
    await user.click(screen.getByRole("tab", { name: "Class Data" }));
    const overview = screen.getByRole("region", {
      name: "Live source overview",
    });
    expect(
      await within(overview).findByText("university", {}, { timeout: 5000 }),
    ).toBeVisible();
    expect(within(overview).getByText('"UCSC"')).toBeVisible();
    expect(within(overview).queryByText('"MIT"')).not.toBeInTheDocument();
    await user.clear(editor);
    await user.paste(
      "class Person { static int age = 20; String label; Person(String label) {} void rename(String value) {} }",
    );
    expect(
      await within(overview).findByRole("heading", {
        name: "Person",
      }),
    ).toBeVisible();
    expect(within(overview).getByText("age")).toBeVisible();
    expect(within(overview).getByText("static")).toBeVisible();
    expect(
      within(overview).getByText("void rename(String value)"),
    ).toBeVisible();
    expect(within(overview).queryByText("university")).not.toBeInTheDocument();
    await user.clear(editor);
    await user.paste("class Broken {");
    expect(
      await screen.findByText(/Could not parse this source/),
    ).toBeVisible();
    expect(
      within(overview).queryByRole("heading", { name: "Person" }),
    ).not.toBeInTheDocument();
    await user.click(screen.getByRole("tab", { name: "Heap" }));
    expect(
      screen.getByRole("button", { name: "Inspect Student Object #1" }),
    ).toBeVisible();
    expect(screen.getByRole("button", { name: /Run/ })).toBeDisabled();
  });

  it("shows unsupported expression diagnostics alongside useful declarations", async () => {
    const user = userEvent.setup();
    render(<Workspace />);
    await user.clear(screen.getByRole("textbox"));
    await user.paste("class A { static int total = 1 + 2; }");
    await user.click(screen.getByRole("tab", { name: "Class Data" }));
    expect(
      await screen.findByText(/Initializer for total is an expression/),
    ).toBeVisible();
    expect(screen.getByText("1 + 2")).toBeVisible();
    expect(screen.getByText("Expression · not evaluated")).toBeVisible();
  });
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
    expect(await screen.findByText("university")).toBeVisible();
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
    expect(await screen.findByText(/Your editor is empty/)).toBeVisible();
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
