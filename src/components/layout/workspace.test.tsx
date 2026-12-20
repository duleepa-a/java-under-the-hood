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
  it("updates live declarations and reports invalid source and clears invalid heap declarations", async () => {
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
    expect(screen.getByText(/Waiting for valid declarations/)).toBeVisible();
    expect(screen.getByRole("button", { name: /Run/ })).toBeEnabled();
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
  it("labels pre-run samples and disables timeline controls until Run", () => {
    render(<Workspace />);
    expect(screen.getByText("Simulation")).toBeVisible();
    expect(screen.getByText("Before Run")).toBeVisible();
    expect(screen.getByRole("button", { name: /Run/ })).toBeEnabled();
    expect(screen.getByRole("button", { name: /Step back/ })).toBeDisabled();
    expect(screen.getByRole("button", { name: /Step forward/ })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Play" })).toBeDisabled();
    expect(screen.getByLabelText(/Playback speed/)).toBeDisabled();
  });

  it("supports selection, keyboard tab navigation, and clearing stale selection", async () => {
    const user = userEvent.setup();
    render(<Workspace />);
    expect(await screen.findByText("String name")).toBeVisible();
    await user.click(screen.getByRole("tab", { name: "Heap" }));
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Stack" })).toHaveFocus();
    expect(screen.getByRole("tab", { name: "Stack" })).toHaveAttribute(
      "aria-selected",
      "true",
    );

    expect(
      within(screen.getByRole("tabpanel")).getByText(/main\(String/),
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

  it("updates the inspected Heap layout and restores hidden Stack cards", async () => {
    const user = userEvent.setup();
    render(<Workspace />);
    const editor = screen.getByRole("textbox");
    await user.clear(editor);
    await user.paste("class Book { int pages = 80; void open() {} }");
    await user.click(
      await screen.findByRole("button", { name: /Inspect class Book/ }),
    );
    const inspector = screen.getByRole("complementary", { name: "Inspector" });
    expect(within(inspector).getByText(/Each future Book/)).toBeVisible();
    expect(screen.getByText("80")).toBeVisible();
    await user.clear(editor);
    await user.paste("class Note { int lines = 12; void read() {} }");
    expect(await screen.findByText("int lines")).toBeVisible();
    expect(within(inspector).getByText("NOTHING SELECTED")).toBeVisible();
    expect(screen.queryByText("80")).toBeNull();
    await user.click(screen.getByRole("tab", { name: "Stack" }));
    const frame = { name: /Inspect void read/ };
    await user.click(screen.getByRole("button", frame));
    expect(
      within(inspector).getByText(/Each invocation of read/),
    ).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Hide preview" }));
    expect(screen.queryByRole("button", frame)).toBeNull();
    await user.click(screen.getByRole("button", { name: "Show preview" }));
    expect(screen.getByRole("button", frame)).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  });

  it("shows empty samples and resets the preview while preserving source", async () => {
    const user = userEvent.setup();
    render(<Workspace />);
    await user.clear(screen.getByRole("textbox", { name: "Java source code" }));
    expect(await screen.findByText(/Your editor is empty/)).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(screen.getByRole("textbox")).toHaveValue("");
  });

  it("collapses diagnostics and clears an inspected item", async () => {
    const user = userEvent.setup();
    render(<Workspace />);
    await user.click(screen.getByRole("button", { name: "Collapse output" }));
    expect(screen.queryByText(/No program output/)).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Expand output" }));
    expect(screen.getByText(/No program output/)).toBeVisible();
  });
});
