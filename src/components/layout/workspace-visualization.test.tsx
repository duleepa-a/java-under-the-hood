import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Workspace } from "./workspace";

vi.mock("@/components/editor/editor-panel", () => ({
  EditorPanel: ({
    source,
    onChange,
    highlightedLine,
  }: {
    source: string;
    onChange: (source: string) => void;
    highlightedLine: number | null;
  }) => (
    <textarea
      aria-label="Java source code"
      data-execution-line={highlightedLine ?? undefined}
      value={source}
      onChange={(event) => onChange(event.target.value)}
    />
  ),
}));

function seek(index: number | "end") {
  const slider = screen.getByRole("slider", { name: "Recorded step" });
  fireEvent.change(slider, {
    target: {
      value: index === "end" ? slider.getAttribute("max") : String(index),
    },
  });
}

describe("visual recorded workspace", () => {
  it("shows aliases to one object and keeps inspected field values tied to the selected step", async () => {
    const user = userEvent.setup();
    render(<Workspace />);
    await user.clear(screen.getByRole("textbox"));
    await user.paste(
      'class Demo { String name; public static void main(String[] args) { Demo first = new Demo(); Demo second = first; second.name = "Shared"; } }',
    );
    await user.click(screen.getByRole("button", { name: "Run" }));
    await screen.findByText(
      /Recorded \d+ simulation steps/,
      {},
      { timeout: 5000 },
    );
    seek("end");
    await user.click(screen.getByRole("button", { name: "Step back" }));
    expect(screen.getAllByRole("article", { name: "Demo #1" })).toHaveLength(1);
    await user.click(
      screen.getByRole("button", {
        name: /Inspect reference first in Demo.main/,
      }),
    );
    const inspector = screen.getByRole("complementary", {
      name: "Recorded item inspector",
    });
    expect(
      within(inspector).getByText(/not another heap object/),
    ).toBeVisible();
    expect(within(inspector).getByText("Target identity")).toBeVisible();
    await user.click(
      screen.getByRole("button", { name: "Inspect name in Fields of Demo #1" }),
    );
    expect(within(inspector).getByText('"Shared"')).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Step back" }));
    expect(within(inspector).getByText("null")).toBeVisible();
    expect(
      screen.getByRole("button", { name: "Inspect name in Fields of Demo #1" }),
    ).toHaveAttribute("aria-pressed", "true");
    seek(0);
    expect(
      within(inspector).getByText(/not present at this step/),
    ).toBeVisible();
    await user.click(
      screen.getByRole("button", { name: "Clear recorded selection" }),
    );
    expect(
      within(inspector).getByText(/Select an object, frame, or field/),
    ).toBeVisible();
  });

  it("highlights the event's source line and clears it for edited source or reset", async () => {
    const user = userEvent.setup();
    render(<Workspace />);
    await user.click(screen.getByRole("button", { name: "Run" }));
    await screen.findByText(/Recorded \d+ simulation steps/);
    seek(4);
    expect(screen.getByRole("textbox")).toHaveAttribute(
      "data-execution-line",
      "11",
    );
    expect(screen.getByRole("article", { name: "Student #1" })).toHaveAttribute(
      "data-affected",
      "true",
    );
    seek(6);
    expect(screen.getByRole("textbox")).toHaveAttribute(
      "data-execution-line",
      "7",
    );
    expect(
      screen.getByRole("button", {
        name: "Inspect name in Fields of Student #1",
      }),
    ).toHaveAttribute("data-affected", "true");
    await user.clear(screen.getByRole("textbox"));
    expect(screen.getByRole("textbox")).not.toHaveAttribute(
      "data-execution-line",
    );
    expect(screen.getByText(/earlier source version/)).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(
      screen.queryByRole("complementary", { name: "Recorded item inspector" }),
    ).not.toBeInTheDocument();
  });

  it("orders active frames first, allows keyboard inspection, and shows a selected returned frame as absent", async () => {
    const user = userEvent.setup();
    render(<Workspace />);
    await user.click(screen.getByRole("button", { name: "Run" }));
    await screen.findByText(/Recorded \d+ simulation steps/);
    seek(5);
    await user.click(screen.getByRole("tab", { name: "Stack" }));
    const stack = screen.getByRole("region", { name: "Recorded stack" });
    expect(within(stack).getAllByRole("article")[0]).toHaveAttribute(
      "data-frame-id",
      "frame-2",
    );
    const frameButton = screen.getByRole("button", {
      name: /Inspect frame frame-2/,
    });
    frameButton.focus();
    await user.keyboard("{Enter}");
    expect(frameButton).toHaveAttribute("aria-pressed", "true");
    const inspector = screen.getByRole("complementary", {
      name: "Recorded item inspector",
    });
    expect(
      within(inspector).getByText("Main-thread frame · Selected step"),
    ).toBeVisible();
    seek(7);
    expect(
      within(inspector).getByText(/not present at this step/),
    ).toBeVisible();
    expect(screen.getByText(/Returned: frame-2/)).toBeVisible();
  });

  it("inspects static values separately from source initializers and clears selection for a new run", async () => {
    const user = userEvent.setup();
    render(<Workspace />);
    await user.click(screen.getByRole("button", { name: "Run" }));
    await screen.findByText(/Recorded \d+ simulation steps/);
    seek("end");
    await user.click(screen.getByRole("tab", { name: "Class Data" }));
    await user.click(
      screen.getByRole("button", {
        name: "Inspect university in Recorded static fields",
      }),
    );
    const inspector = screen.getByRole("complementary", {
      name: "Recorded item inspector",
    });
    expect(within(inspector).getByText('"MIT"')).toBeVisible();
    expect(
      await within(
        screen.getByRole("region", { name: "Live source overview" }),
      ).findByText('"UCSC"'),
    ).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Step back" }));
    await user.click(screen.getByRole("button", { name: "Step back" }));
    expect(within(inspector).getByText('"UCSC"')).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Run" }));
    await screen.findByText(/Recorded \d+ simulation steps/);
    expect(
      within(inspector).getByText(/Select an object, frame, or field/),
    ).toBeVisible();
  });
});
