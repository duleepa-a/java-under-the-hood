export type Point = { x: number; y: number };
export type ReferenceRoute = {
  start: Point;
  end: Point;
  direction: "across" | "down";
};

export function referencePath({
  start,
  end,
  direction,
}: ReferenceRoute): string {
  if (direction === "down") {
    const gutter = Math.max(3, Math.min(start.x, end.x) - 24);
    return `M ${start.x} ${start.y} C ${gutter} ${start.y}, ${gutter} ${end.y}, ${end.x} ${end.y}`;
  }
  const middle = (start.x + end.x) / 2;
  return `M ${start.x} ${start.y} C ${middle} ${start.y}, ${middle} ${end.y}, ${end.x} ${end.y}`;
}
