import { expect, type Locator } from "@playwright/test";

// Check actual rendered text pairs. This is deliberately not a full accessibility audit.
export async function expectReadableText(locator: Locator) {
  for (const element of await locator.all()) {
    const contrast = await element.evaluate((node) => {
      function channels(color: string) {
        return (color.match(/[\d.]+/g) ?? []).map(Number);
      }
      function luminance(rgb: number[]) {
        const linear = rgb.slice(0, 3).map((channel) => {
          const value = channel / 255;
          return value <= 0.04045
            ? value / 12.92
            : ((value + 0.055) / 1.055) ** 2.4;
        });
        return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
      }
      let parent: Element | null = node;
      let background: number[] = [];
      while (parent) {
        const color = channels(getComputedStyle(parent).backgroundColor);
        if (color.length === 3 || color[3] === 1) {
          background = color;
          break;
        }
        // The checked surfaces use opaque colors or fully transparent backgrounds.
        if (color[3] !== 0)
          throw new Error("Contrast helper needs an opaque surface.");
        parent = parent.parentElement;
      }
      if (!background.length) throw new Error("No opaque background found.");
      const foreground = luminance(channels(getComputedStyle(node).color));
      const surface = luminance(background);
      return {
        text: node.textContent,
        ratio:
          (Math.max(foreground, surface) + 0.05) /
          (Math.min(foreground, surface) + 0.05),
      };
    });
    expect(
      contrast.ratio,
      `Text contrast: ${contrast.text}`,
    ).toBeGreaterThanOrEqual(4.5);
  }
}
