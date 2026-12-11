import { expect, test } from "@playwright/test";
import { moderateProgram } from "./helpers/moderate-program";
import { expectReadableText } from "./helpers/contrast";

test("examples support keyboard loading, edit protection, diagnostic recovery, and readable controls", async ({
  page,
  isMobile,
}, testInfo) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.goto("/");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to workspace" });
  await expect(skip).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
  const chooser = page.getByRole("combobox", { name: "Explore an example" });
  await chooser.focus();
  await expect(chooser).toHaveCSS("outline-style", "solid");
  await expect(chooser).toHaveCSS("outline-color", "rgb(138, 180, 250)");
  // Chrome can quantize the 2px CSS outline at fractional Windows display scaling.
  expect(
    await chooser.evaluate((node) =>
      parseFloat(getComputedStyle(node).outlineWidth),
    ),
  ).toBeGreaterThanOrEqual(1.5);
  await chooser.press("Home");
  await chooser.press("ArrowDown");
  await expect(chooser).toHaveValue("static");
  await chooser.press("Tab");
  const load = page.getByRole("button", { name: "Load example" });
  await expect(load).toBeFocused();
  await load.press("Enter");
  await expect(page.getByText("Campus.java", { exact: true })).toBeVisible();
  await page
    .getByRole("button", { name: "Use plain-text editor", exact: true })
    .click();
  const editor = page.getByRole("textbox", { name: "Java source code" });
  await expect(editor).toHaveValue(/class Campus/);
  await editor.fill((await editor.inputValue()) + "\n// my changes");
  await chooser.selectOption("alias");
  await load.click();
  const cancel = page.getByRole("button", { name: "Keep editing" });
  await expect(cancel).toBeFocused();
  await cancel.press("Enter");
  await expect(editor).toHaveValue(/my changes/);
  await expect(load).toBeFocused();
  // Restore uses the loaded example rather than the original Student source.
  await page.getByRole("button", { name: "Restore example" }).click();
  await expect(editor).toHaveValue(/class Campus/);
  await expect(editor).not.toHaveValue(/my changes/);
  await load.click();
  await expect(editor).toHaveValue(/class Note/);
  await editor.fill((await editor.inputValue()) + "\n// edited note");
  await chooser.selectOption("arrays");
  await load.click();
  await page.getByRole("button", { name: "Replace source" }).click();
  await expect(editor).toHaveValue(/int\[\] scores/);
  await page.getByRole("button", { name: "Collapse output" }).click();
  await page.getByRole("button", { name: "Run", exact: true }).click();
  const diagnostics = page.getByRole("list", { name: "Run diagnostics" });
  await expect(diagnostics).toBeVisible();
  await expect(diagnostics).toContainText("Choose an example marked Supported");
  await expect(
    page.getByRole("slider", { name: "Recorded step" }),
  ).toBeDisabled();
  await page
    .getByRole("link", { name: "Review supported syntax and limits" })
    .click();
  await expect(page.locator("#simulation-help")).toHaveAttribute("open", "");
  await chooser.selectOption("null-access");
  await load.click();
  await page.getByRole("button", { name: "Run", exact: true }).click();
  await expect(diagnostics).toContainText(
    "Step back through the recorded prefix",
  );
  await expect(
    page.getByRole("slider", { name: "Recorded step" }),
  ).toBeEnabled();
  await chooser.selectOption("method");
  await load.click();
  await page.getByRole("button", { name: "Run", exact: true }).click();
  await expect(page.getByText(/Recorded \d+ simulation steps/)).toBeVisible();
  await page.getByRole("slider", { name: "Recorded step" }).press("End");
  await expect(page.getByLabel("Simulated program output")).toHaveText(
    "true\n",
  );
  await expect(diagnostics).toHaveCount(0);
  const heapTab = page.getByRole("tab", { name: "Heap", exact: true });
  await heapTab.focus();
  await heapTab.press("End");
  await expect(
    page.getByRole("tab", { name: "Class Data", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Home");
  await expect(heapTab).toBeFocused();
  await expectReadableText(
    page.locator(
      ".example-picker label, .example-description p, .example-availability, #example-program, .primary-button, .secondary-button, .panel-heading h2, .sample-notice, .runtime-heading h3, .runtime-card h4 button, .binding-row, .runtime-inspector p, .memory-tabs button, .subtle-button:not(:disabled)",
    ),
  );
  await page
    .getByRole("region", { name: "Example programs" })
    .screenshot({ path: testInfo.outputPath("example-programs.png") });
  await page.setViewportSize({ width: isMobile ? 320 : 768, height: 1000 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  expect(errors).toEqual([]);
});

test("moderate supported program records and seeks without losing objects", async ({
  page,
}, testInfo) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.goto("/");
  await page
    .getByRole("button", { name: "Use plain-text editor", exact: true })
    .click();
  const source = moderateProgram();
  await page.getByRole("textbox", { name: "Java source code" }).fill(source);
  // First run includes lazy adapter loading. Subsequent measurements use the same source.
  const recordMs: number[] = [];
  const seekMs: number[] = [];
  for (let iteration = 0; iteration < 4; iteration++) {
    const start = await page.evaluate(() => performance.now());
    await page.getByRole("button", { name: "Run", exact: true }).click();
    await expect(page.getByText(/Recorded \d+ simulation steps/)).toBeVisible();
    recordMs.push((await page.evaluate(() => performance.now())) - start);
    const slider = page.getByRole("slider", { name: "Recorded step" });
    const seekStart = await page.evaluate(() => performance.now());
    await slider.press("End");
    await expect(
      page.getByRole("region", { name: "Recorded heap" }).getByRole("article"),
    ).toHaveCount(48);
    await expect(page.getByLabel("Simulated program output")).toHaveText(
      "47\n",
    );
    seekMs.push((await page.evaluate(() => performance.now())) - seekStart);
    await slider.press("ArrowLeft");
    await expect(page.locator(".reference-edge")).toHaveCount(48);
    await slider.press("Home");
    await expect(
      page.getByRole("region", { name: "Recorded heap" }).getByRole("article"),
    ).toHaveCount(0);
  }
  const measurement = {
    project: testInfo.project.name,
    sourceCharacters: source.length,
    objectCount: 48,
    recordedSteps: Number(
      await page
        .getByRole("slider", { name: "Recorded step" })
        .getAttribute("max"),
    ),
    recordMs,
    seekMs,
    userAgent: await page.evaluate(() => navigator.userAgent),
    note: "End-to-end Playwright wall time includes automation and UI waits. First recording includes lazy loading; mobile is viewport emulation, not phone hardware. No portable timing guarantee is asserted.",
  };
  await testInfo.attach("performance-observation", {
    body: JSON.stringify(measurement, null, 2),
    contentType: "application/json",
  });
  console.log(JSON.stringify(measurement));
  expect(errors).toEqual([]);
});
