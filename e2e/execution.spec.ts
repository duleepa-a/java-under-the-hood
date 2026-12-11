import { expect, test } from "@playwright/test";

test("starter simulation supports reversible stepping, playback, references, static state, and reset", async ({
  page,
}, testInfo) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await page.getByRole("button", { name: "Run", exact: true }).click();
  await expect(page.getByText(/Recorded \d+ simulation steps/)).toBeVisible();
  const slider = page.getByRole("slider", { name: "Recorded step" });
  await expect(slider).toHaveValue("0");
  await expect(
    page.getByRole("button", { name: "Step back", exact: true }),
  ).toBeDisabled();
  await expect(
    page.getByText("No objects have been created in this state."),
  ).toBeVisible();
  for (let step = 0; step < 4; step++)
    await page
      .getByRole("button", { name: "Step forward", exact: true })
      .click();
  await expect(
    page.getByRole("article", { name: "Student #1", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Step back", exact: true }).click();
  await expect(
    page.getByRole("article", { name: "Student #1", exact: true }),
  ).toHaveCount(0);
  await slider.press("End");
  await expect(
    page.getByRole("article", { name: "Student #1", exact: true }),
  ).toContainText('"Alice"');
  await expect(
    page.getByRole("article", { name: "Student #2", exact: true }),
  ).toContainText('"Bob"');
  await expect(
    page.getByRole("button", { name: "Step forward", exact: true }),
  ).toBeDisabled();
  await page.getByRole("tab", { name: "Stack", exact: true }).click();
  await expect(page.getByText("No active frames in this state.")).toBeVisible();
  await slider.press("ArrowLeft");
  await expect(
    page
      .getByRole("region", { name: "Recorded stack" })
      .getByText("→ Student #1", { exact: true }),
  ).toBeVisible();
  await page.getByRole("tab", { name: "Class Data", exact: true }).click();
  const runtime = page.getByRole("region", { name: "Recorded static state" });
  await expect(runtime.getByText('"MIT"', { exact: true })).toBeVisible();
  await expect(
    page
      .getByRole("region", { name: "Live source overview" })
      .getByText('"UCSC"', { exact: true }),
  ).toBeVisible();
  await slider.press("ArrowLeft");
  await expect(runtime.getByText('"UCSC"', { exact: true })).toBeVisible();
  await slider.press("Home");
  await page
    .getByRole("combobox", { name: "Playback speed" })
    .selectOption("2");
  await page.getByRole("button", { name: "Play", exact: true }).click();
  await expect(slider).not.toHaveValue("0");
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Play", exact: true }),
  ).toBeEnabled();
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Inspect Student Object #1" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Step forward", exact: true }),
  ).toBeDisabled();
  expect(errors).toEqual([]);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.getByRole("button", { name: "Run", exact: true }).click();
  await expect(page.getByText(/Recorded \d+ simulation steps/)).toBeVisible();
  await slider.press("End");
  await page.screenshot({
    path: testInfo.outputPath("simulation.png"),
    fullPage: true,
  });
});

test("records output and aliasing, identifies stale source, and blocks unsupported runs", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Use plain-text editor", exact: true })
    .click();
  const editor = page.getByRole("textbox", { name: "Java source code" });
  await editor.fill(
    'class Demo { String name; Demo(String name) { this.name = name; } void rename(String value) { name = value; } public static void main(String[] args) { Demo first = new Demo("Alice"); Demo second = first; second.rename("Shared"); System.out.println(first.name); } }',
  );
  await page.getByRole("button", { name: "Run", exact: true }).click();
  await expect(page.getByText(/Recorded \d+ simulation steps/)).toBeVisible();
  await page.getByRole("slider", { name: "Recorded step" }).press("End");
  await expect(
    page.getByRole("region", { name: "Recorded heap" }).getByRole("article"),
  ).toHaveCount(1);
  await expect(
    page.getByRole("article", { name: "Demo #1", exact: true }),
  ).toContainText('"Shared"');
  await expect(page.getByLabel("Simulated program output")).toContainText(
    "Shared",
  );
  await editor.fill(
    "class Demo { public static void main(String[] args) { while (true) {} } }",
  );
  await expect(
    page.getByText(/These recorded states belong to an earlier source version/),
  ).toBeVisible();
  await expect(page.getByLabel("Simulated program output")).toContainText(
    "Shared",
  );
  await expect(
    page.getByRole("button", { name: "Play", exact: true }),
  ).toBeDisabled();
  await page.getByRole("button", { name: "Run", exact: true }).click();
  await expect(page.getByText(/Simulation blocked/)).toBeVisible();
  await expect(
    page.getByRole("list", { name: "Run diagnostics" }),
  ).toContainText("Loops");
  await expect(
    page.getByRole("region", { name: "Recorded heap" }).getByRole("article"),
  ).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Step forward", exact: true }),
  ).toBeDisabled();
  await editor.fill(
    'class Demo { String name; public static void main(String[] args) { Demo d = null; d.name = "x"; } }',
  );
  await page.getByRole("button", { name: "Run", exact: true }).click();
  await expect(
    page.getByText(/Simulation stopped with a diagnostic/),
  ).toBeVisible();
  await expect(
    page.getByRole("list", { name: "Run diagnostics" }),
  ).toContainText("through null");
});
