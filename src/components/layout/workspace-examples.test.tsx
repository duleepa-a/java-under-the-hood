import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { EXAMPLE_PROGRAMS } from "@/features/examples/application/example-programs";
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

describe("example workspace", () => {
  it("previews without replacing source, protects edits, and clears the previous run on confirmed load", async () => {
    const user = userEvent.setup();
    render(<Workspace />);
    const source = screen.getByRole("textbox", { name: "Java source code" });
    const chooser = screen.getByRole("combobox", {
      name: "Explore an example",
    });
    await user.click(screen.getByRole("button", { name: "Run" }));
    await screen.findByText(
      /Recorded \d+ simulation steps/,
      {},
      { timeout: 5000 },
    );
    fireEvent.change(source, { target: { value: "class MyDraft {}" } });
    await user.selectOptions(chooser, "alias");
    expect(source).toHaveValue("class MyDraft {}");
    await user.click(screen.getByRole("button", { name: "Load example" }));
    expect(screen.getByRole("button", { name: "Keep editing" })).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "Keep editing" }));
    expect(source).toHaveValue("class MyDraft {}");
    expect(screen.getByRole("button", { name: "Load example" })).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "Load example" }));
    await user.click(screen.getByRole("button", { name: "Replace source" }));
    expect(source).toHaveValue(
      EXAMPLE_PROGRAMS.find((item) => item.id === "alias")!.source,
    );
    expect(
      screen.queryByText(/earlier source version/),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("slider", { name: "Recorded step" }),
    ).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(source).toHaveValue(
      EXAMPLE_PROGRAMS.find((item) => item.id === "alias")!.source,
    );
  });

  it("opens collapsed diagnostics for a blocked run and can recover through a supported example", async () => {
    const user = userEvent.setup();
    render(<Workspace />);
    const chooser = screen.getByRole("combobox", {
      name: "Explore an example",
    });
    await user.selectOptions(chooser, "arrays");
    await user.click(screen.getByRole("button", { name: "Load example" }));
    await user.click(screen.getByRole("button", { name: "Collapse output" }));
    await user.click(screen.getByRole("button", { name: "Run" }));
    const diagnostics = await screen.findByRole("list", {
      name: "Run diagnostics",
    });
    expect(
      within(diagnostics).getByText(/Choose an example marked Supported/),
    ).toBeVisible();
    expect(
      screen.getByRole("button", { name: "Collapse output" }),
    ).toHaveAttribute("aria-expanded", "true");
    expect(
      screen.getByRole("slider", { name: "Recorded step" }),
    ).toBeDisabled();
    await user.selectOptions(chooser, "method");
    await user.click(screen.getByRole("button", { name: "Load example" }));
    await user.click(screen.getByRole("button", { name: "Run" }));
    await screen.findByText(/Recorded \d+ simulation steps/);
    expect(
      screen.queryByRole("list", { name: "Run diagnostics" }),
    ).not.toBeInTheDocument();
    const slider = screen.getByRole("slider", { name: "Recorded step" });
    fireEvent.change(slider, { target: { value: slider.getAttribute("max") } });
    expect(screen.getByLabelText("Simulated program output")).toHaveTextContent(
      "true",
    );
  });
});
