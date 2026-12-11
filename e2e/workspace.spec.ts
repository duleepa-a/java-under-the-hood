import { expect, test } from "@playwright/test";

test("editor and sample exploration work without claiming execution", async ({
  page,
}, testInfo) => {
  const browserErrors: string[] = [];
  page.on("pageerror", (error) => browserErrors.push(error.message));
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Java, made visible." }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: /Run/ })).toBeDisabled();
  await expect(page.locator(".monaco-editor")).toBeVisible();
  await expect(page.locator(".view-lines")).toContainText("class Student");
  await expect(
    page
      .locator(".view-lines span")
      .filter({ hasText: /^class$/ })
      .first(),
  ).toHaveCSS("color", "rgb(189, 172, 245)");

  await page.getByRole("button", { name: "Inspect Student Object #1" }).click();
  await expect(
    page.getByText(/An illustrative Student instance/),
  ).toBeVisible();
  await page.getByRole("tab", { name: "Stack", exact: true }).click();
  await expect(page.getByText("Student.main", { exact: true })).toBeVisible();
  await page.getByRole("tab", { name: "Class Data" }).click();
  await expect(
    page.getByRole("tabpanel").getByText("university", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Hide samples" }).click();
  await expect(page.getByText("No memory state to display")).toBeVisible();
  await page.getByRole("button", { name: "Reset preview" }).click();
  await expect(
    page.getByRole("tab", { name: "Heap", exact: true }),
  ).toHaveAttribute("aria-selected", "true");

  // Monaco's accessible editor is exercised here rather than mocked as in component tests.
  const editor = page.getByRole("textbox", { name: "Java source code" });
  await page.locator(".view-lines .view-line").first().click();
  await editor.press("ControlOrMeta+A");
  await editor.pressSequentially("class Changed {}");
  await expect(page.getByText(/Source edited/)).toBeVisible();
  await page.getByRole("button", { name: "Restore example" }).click();
  await expect(page.getByText(/Illustrative samples only/)).toBeVisible();

  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  expect(browserErrors).toEqual([]);
  await page.screenshot({
    path: testInfo.outputPath("workspace.png"),
    fullPage: true,
  });
});
