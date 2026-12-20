import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Workspace } from "./workspace";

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

function seekEnd() {
  const slider = screen.getByRole("slider", { name: "Recorded step" });
  fireEvent.change(slider, { target: { value: slider.getAttribute("max") } });
}

describe("recorded simulation workspace", () => {
  it("runs the starter, steps forward/back, and separates static runtime state from source", async () => {
    const user = userEvent.setup();
    render(<Workspace />);
    await user.click(screen.getByRole("button", { name: "Run" }));
    expect(
      await screen.findByText(
        /Recorded \d+ simulation steps/,
        {},
        { timeout: 5000 },
      ),
    ).toBeVisible();
    expect(screen.getByRole("button", { name: "Step back" })).toBeDisabled();
    expect(
      screen.getByText("No objects have been created in this state."),
    ).toBeVisible();
    for (let step = 0; step < 4; step++)
      await user.click(screen.getByRole("button", { name: "Step forward" }));
    expect(screen.getByRole("article", { name: "Student #1" })).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Step back" }));
    expect(
      screen.queryByRole("article", { name: "Student #1" }),
    ).not.toBeInTheDocument();
    seekEnd();
    expect(
      screen.getByRole("article", { name: "Student #1" }),
    ).toHaveTextContent('"Alice"');
    expect(
      screen.getByRole("article", { name: "Student #2" }),
    ).toHaveTextContent('"Bob"');
    expect(screen.getByRole("button", { name: "Step forward" })).toBeDisabled();
    await user.click(screen.getByRole("tab", { name: "Class Data" }));
    const runtime = screen.getByRole("region", {
      name: "Recorded static state",
    });
    const source = screen.getByRole("region", { name: "Live source overview" });
    expect(within(runtime).getByText('"MIT"')).toBeVisible();
    expect(await within(source).findByText('"UCSC"')).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Step back" }));
    await user.click(screen.getByRole("button", { name: "Step back" }));
    expect(within(runtime).getByText('"UCSC"')).toBeVisible();
    await user.click(screen.getByRole("tab", { name: "Stack" }));
    expect(
      within(screen.getByRole("region", { name: "Recorded stack" })).getByText(
        "→ Student #1",
      ),
    ).toBeVisible();
    await user.click(screen.getByRole("tab", { name: "All Memory" }));
    const combined = within(screen.getByRole("tabpanel"));
    for (const name of [
      "Recorded heap",
      "Recorded stack",
      "Recorded static state",
    ]) {
      expect(combined.getByRole("region", { name })).toBeVisible();
    }
    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(screen.getByRole("button", { name: "Step forward" })).toBeDisabled();
    expect(screen.getByRole("region", { name: "Before Run" })).toBeVisible();
  });

  it("shows selected-step output, marks edited source stale, and reruns the new source", async () => {
    const user = userEvent.setup();
    render(<Workspace />);
    const editor = screen.getByRole("textbox");
    await user.clear(editor);
    await user.paste(
      'class Demo { public static void main(String[] args) { System.out.println("first"); } }',
    );
    await user.click(screen.getByRole("button", { name: "Run" }));
    await screen.findByText(/Recorded \d+ simulation steps/);
    expect(
      screen.queryByLabelText("Simulated program output"),
    ).not.toBeInTheDocument();
    seekEnd();
    expect(screen.getByLabelText("Simulated program output")).toHaveTextContent(
      "first",
    );
    await user.click(screen.getByRole("button", { name: "Step back" }));
    await user.click(screen.getByRole("button", { name: "Step back" }));
    expect(
      screen.queryByLabelText("Simulated program output"),
    ).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Play" }));
    expect(screen.getByRole("button", { name: "Pause" })).toBeVisible();
    await user.clear(editor);
    await user.paste(
      'class Demo { public static void main(String[] args) { System.out.println("second"); } }',
    );
    expect(
      screen.getByText(
        /These recorded states belong to an earlier source version/,
      ),
    ).toBeVisible();
    expect(screen.getByRole("button", { name: "Play" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Run" }));
    await waitFor(() =>
      expect(
        screen.queryByText(/These recorded states belong/),
      ).not.toBeInTheDocument(),
    );
    await screen.findByText(/Recorded \d+ simulation steps/);
    seekEnd();
    expect(screen.getByLabelText("Simulated program output")).toHaveTextContent(
      "second",
    );
    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(editor).toHaveValue(
      'class Demo { public static void main(String[] args) { System.out.println("second"); } }',
    );
  });

  it("blocks unsupported code without showing demo data as a runtime result and reports null access", async () => {
    const user = userEvent.setup();
    render(<Workspace />);
    const editor = screen.getByRole("textbox");
    await user.clear(editor);
    await user.paste(
      "class Demo { public static void main(String[] args) { while (true) {} } }",
    );
    await user.click(screen.getByRole("button", { name: "Run" }));
    expect(await screen.findByText(/Simulation blocked/)).toBeVisible();
    expect(
      screen.getByRole("list", { name: "Run diagnostics" }),
    ).toHaveTextContent(/Loops/);
    expect(
      screen.queryByRole("button", { name: "Inspect Student Object #1" }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Step forward" })).toBeDisabled();
    await user.clear(editor);
    await user.paste(
      'class Demo { String name; public static void main(String[] args) { Demo d = null; d.name = "x"; } }',
    );
    await user.click(screen.getByRole("button", { name: "Run" }));
    expect(
      await screen.findByText(/Simulation stopped with a diagnostic/),
    ).toBeVisible();
    expect(
      screen.getByRole("list", { name: "Run diagnostics" }),
    ).toHaveTextContent(/through null/);
  });
});
