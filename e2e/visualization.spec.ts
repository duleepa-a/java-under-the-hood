import { expect, test, type Page } from "@playwright/test";

async function seek(page: Page, step: number) {
  const slider = page.getByRole("slider", { name: "Recorded step" });
  await slider.press("Home");
  for (let index = 0; index < step; index++) await slider.press("ArrowRight");
}

async function expectAttachedArrows(page: Page) {
  const paths = page.locator(".reference-edge");
  for (const path of await paths.all()) {
    await expect
      .poll(async () =>
        path.evaluate((element) => {
          if (!(element instanceof SVGPathElement)) return Infinity;
          const canvas = element.closest(".reference-map-canvas");
          const target = Array.from(
            canvas?.querySelectorAll<HTMLElement>("[data-object-id]") ?? [],
          ).find((node) => node.dataset.objectId === element.dataset.targetId);
          const source = Array.from(
            canvas?.querySelectorAll<HTMLElement>("[data-source-id]") ?? [],
          ).find(
            (node) => node.dataset.sourceId === element.dataset.referenceId,
          );
          if (!canvas || !source || !target) return Infinity;
          const bounds = canvas.getBoundingClientRect();
          const targetBounds = target.getBoundingClientRect();
          const sourceBounds = source.getBoundingClientRect();
          const start = element.getPointAtLength(0);
          const end = element.getPointAtLength(element.getTotalLength());
          return Math.max(
            Math.abs(end.x - (targetBounds.left - bounds.left)),
            Math.abs(
              end.y - (targetBounds.top + targetBounds.height / 2 - bounds.top),
            ),
            Math.abs(
              start.y -
                (sourceBounds.top + sourceBounds.height / 2 - bounds.top),
            ),
            Math.min(
              Math.abs(start.x - (sourceBounds.left - bounds.left)),
              Math.abs(start.x - (sourceBounds.right - bounds.left)),
            ),
          );
        }),
      )
      .toBeLessThan(2);
  }
}

test("selected events highlight matching source, affected values, and inspectable frames", async ({
  page,
  isMobile,
}, testInfo) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(page.locator(".monaco-editor")).toBeVisible();
  await page.getByRole("button", { name: "Run", exact: true }).click();
  await expect(page.getByText(/Recorded \d+ simulation steps/)).toBeVisible();
  await seek(page, 4);
  await expect(page.locator(".monaco-container")).toHaveAttribute(
    "data-execution-line",
    "11",
  );
  await expect(page.locator(".execution-source-line").first()).toHaveCSS(
    "background-color",
    "rgb(248, 230, 109)",
  );
  const object = page.getByRole("article", { name: "Student #1", exact: true });
  await expect(object).toHaveAttribute("data-affected", "true");
  await expect(object.getByText("Allocated", { exact: true })).toBeVisible();
  await seek(page, 6);
  await expect(page.locator(".monaco-container")).toHaveAttribute(
    "data-execution-line",
    "7",
  );
  const line = await page
    .locator(".view-lines .view-line")
    .filter({ hasText: "this.name" })
    .boundingBox();
  const highlight = await page
    .locator(".execution-source-line")
    .first()
    .boundingBox();
  expect(line).not.toBeNull();
  expect(highlight).not.toBeNull();
  expect(Math.abs(line!.y - highlight!.y)).toBeLessThan(2);
  const field = page.getByRole("button", {
    name: "Inspect name in Fields of Student #1",
    exact: true,
  });
  await expect(field).toHaveAttribute("data-affected", "true");
  await field.click();
  const inspector = page.getByRole("complementary", {
    name: "Recorded item inspector",
  });
  await expect(inspector.getByText('"Alice"', { exact: true })).toBeVisible();
  await expect(
    inspector.getByText(/String content is shown inline/),
  ).toBeVisible();
  await seek(page, 5);
  await page.getByRole("tab", { name: "Stack", exact: true }).click();
  const stack = page.getByRole("region", { name: "Recorded stack" });
  await expect(stack.getByRole("article").first()).toHaveAttribute(
    "data-frame-id",
    "frame-2",
  );
  const frame = page.getByRole("button", { name: /Inspect frame frame-2/ });
  await frame.focus();
  await frame.press("Enter");
  await expect(frame).toHaveAttribute("aria-pressed", "true");
  await expect(
    inspector.getByText("Main-thread frame · Selected step", { exact: true }),
  ).toBeVisible();
  await seek(page, 7);
  await expect(inspector.getByText(/not present at this step/)).toBeVisible();
  await expect(page.getByText(/Returned: frame-2/)).toBeVisible();
  await page.getByRole("tab", { name: "Heap", exact: true }).click();
  await seek(page, 6);
  await page
    .getByRole("button", { name: "Use plain-text editor", exact: true })
    .click();
  const recordedLine = page.getByRole("region", {
    name: "Selected recorded source line",
  });
  await expect(recordedLine).toHaveAttribute("data-execution-line", "7");
  await expect(recordedLine.locator("mark")).toContainText("this.name = name;");
  if (isMobile)
    await page.screenshot({
      path: testInfo.outputPath("plain-source-step.png"),
      fullPage: true,
    });
  const editor = page.getByRole("textbox", { name: "Java source code" });
  await editor.fill((await editor.inputValue()) + "\n// source edited");
  await expect(page.getByText(/earlier source version/)).toBeVisible();
  await expect(recordedLine).toHaveCount(0);
  await page
    .getByRole("button", { name: "Use Monaco editor", exact: true })
    .click();
  await expect(page.locator(".monaco-editor")).toBeVisible();
  await expect(page.locator(".monaco-container")).not.toHaveAttribute(
    "data-execution-line",
  );
  await expect(page.locator(".execution-source-line")).toHaveCount(0);
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await expect(inspector).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("alias arrows share one object, track resizing and null, and respect reduced motion", async ({
  page,
  isMobile,
}, testInfo) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await page
    .getByRole("button", { name: "Use plain-text editor", exact: true })
    .click();
  await page.getByRole("textbox", { name: "Java source code" })
    .fill(`class Demo {
    String name;
    public static void main(String[] args) {
        Demo first = new Demo();
        Demo second = first;
        first.name = "Shared";
        second = null;
    }
}`);
  await page.getByRole("button", { name: "Run", exact: true }).click();
  await expect(page.getByText(/Recorded \d+ simulation steps/)).toBeVisible();
  const slider = page.getByRole("slider", { name: "Recorded step" });
  await slider.press("End");
  await slider.press("ArrowLeft");
  await slider.press("ArrowLeft");
  const heap = page.getByRole("region", { name: "Recorded heap" });
  await expect(heap.getByRole("article")).toHaveCount(1);
  await expect(page.locator(".reference-edge")).toHaveCount(2);
  await expect(
    page.locator('.reference-edge[data-target-id="Demo #1"]'),
  ).toHaveCount(2);
  await expectAttachedArrows(page);
  const reference = page.getByRole("button", {
    name: /Inspect reference second in Demo.main/,
  });
  await reference.focus();
  await reference.press("Enter");
  await expect(reference).toHaveAttribute("aria-pressed", "true");
  const inspector = page.getByRole("complementary", {
    name: "Recorded item inspector",
  });
  await expect(inspector.getByText(/not another heap object/)).toBeVisible();
  await expect(
    page
      .getByRole("article", { name: "Demo #1", exact: true })
      .getByText("Target", { exact: true }),
  ).toBeVisible();
  await page
    .getByRole("region", { name: "Memory explorer" })
    .screenshot({ path: testInfo.outputPath("reference-map.png") });
  await page.setViewportSize({ width: isMobile ? 600 : 950, height: 1000 });
  await expectAttachedArrows(page);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await slider.press("ArrowRight");
  await expect(page.locator(".reference-edge")).toHaveCount(1);
  await expect(reference).toHaveCount(0);
  await expect(inspector.getByText("null", { exact: true })).toBeVisible();
  await expect(
    inspector.getByText("Target identity", { exact: true }),
  ).toHaveCount(0);
  await slider.press("ArrowLeft");
  await expect(reference).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".reference-edge")).toHaveCount(2);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await seek(page, 3);
  const object = page.getByRole("article", { name: "Demo #1", exact: true });
  await expect(object).toHaveAttribute("data-affected", "true");
  await expect(object).toHaveCSS("animation-name", "none");
  await page
    .getByRole("button", { name: "Inspect object Demo #1", exact: true })
    .click();
  await slider.press("Home");
  await expect(inspector.getByText(/not present at this step/)).toBeVisible();
  expect(errors).toEqual([]);
});
