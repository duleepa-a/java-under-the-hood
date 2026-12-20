import { expect, test, type Page } from "@playwright/test";

async function replaceSource(page: Page, source: string) {
  const editor = page.getByRole("textbox", { name: "Java source code" });
  if (await page.locator(".monaco-editor").count()) {
    await page.locator(".view-lines .view-line").first().click();
    await editor.press("ControlOrMeta+A");
    await page.keyboard.insertText(source);
  } else {
    await editor.fill(source);
  }
}

test("Class Data follows source edits and reports limitations without Run", async ({
  page,
  isMobile,
}, testInfo) => {
  const browserErrors: string[] = [];
  page.on("pageerror", (error) => browserErrors.push(error.message));
  await page.goto("/");
  await expect(page.locator(".monaco-editor")).toBeVisible();
  await page.getByRole("tab", { name: "Class Data" }).click();
  const overview = page.getByRole("region", { name: "Live source overview" });
  const preview = page.getByRole("region", { name: "Before Run" });
  const shared = preview
    .locator(".declaration-area")
    .filter({ hasText: "Shared static fields" });
  const instances = preview
    .locator(".declaration-area")
    .filter({ hasText: "Fields per future instance" });
  await expect(overview.getByText("university", { exact: true })).toBeVisible();
  await expect(overview.getByText('"UCSC"', { exact: true })).toBeVisible();
  await expect(overview.getByText('"MIT"', { exact: true })).toHaveCount(0);
  if (isMobile)
    await page.getByRole("button", { name: "Use plain-text editor" }).click();

  await replaceSource(
    page,
    "class Person { static int age = 20; Person() {} void rename(String value) {} }",
  );
  await expect(
    overview.getByRole("heading", { name: "Person", exact: true }),
  ).toBeVisible();
  await expect(overview.getByRole("article")).toHaveCount(1);
  await expect(overview.getByText("static", { exact: true })).toBeVisible();
  await page.getByRole("tab", { name: "All Memory" }).click();
  await expect(shared).toContainText("int age = 20");
  await page.getByRole("tab", { name: "Class Data" }).click();
  await expect(
    overview.getByText("void rename(String value)", { exact: true }),
  ).toBeVisible();
  await replaceSource(
    page,
    "class Person { int age = 21; String rename(int value) { return null; } }",
  );
  await expect(overview.getByText("instance", { exact: true })).toBeVisible();
  await page.getByRole("tab", { name: "All Memory" }).click();
  await expect(instances).toContainText("int age = 21");
  await expect(shared).not.toContainText("age");
  await page.getByRole("tab", { name: "Class Data" }).click();
  await expect(
    overview.getByText("String rename(int value)", { exact: true }),
  ).toBeVisible();
  await expect(overview.getByText("21", { exact: true })).toBeVisible();

  await replaceSource(page, "class Broken { int value = ; }");
  await expect(page.getByText(/Could not parse this source/)).toBeVisible();
  await expect(preview.getByRole("article")).toHaveCount(0);
  await expect(
    overview.getByRole("heading", { name: "Person", exact: true }),
  ).toHaveCount(0);
  await replaceSource(page, "class Person { int age = 1 + 2; }");
  await expect(
    page.getByText(/Initializer for age is an expression/),
  ).toBeVisible();
  await expect(overview.getByText("Expression · not evaluated")).toBeVisible();
  await page.getByRole("button", { name: "Restore example" }).click();
  await expect(overview.getByText("university", { exact: true })).toBeVisible();
  if (isMobile) {
    await expect(
      page.getByRole("textbox", { name: "Java source code" }),
    ).toHaveValue(/class Student/);
    await page.getByRole("button", { name: "Use Monaco editor" }).click();
    await expect(page.locator(".monaco-editor")).toBeVisible();
  }
  await expect(page.getByRole("button", { name: /Run/ })).toBeEnabled();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  expect(browserErrors).toEqual([]);
  await page.screenshot({
    path: testInfo.outputPath("live-source.png"),
    fullPage: true,
  });
});
