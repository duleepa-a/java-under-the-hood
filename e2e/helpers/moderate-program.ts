// Stay below the documented 64-object / 600-state limits without adding Java loops.
export function moderateProgram(count = 48): string {
  const statements = Array.from(
    { length: count },
    (_, index) =>
      `        Batch item${index} = new Batch();\n        item${index}.value = ${index};`,
  ).join("\n");
  return `class Batch {
    int value;
    public static void main(String[] args) {
${statements}
        System.out.println(item${count - 1}.value);
    }
}`;
}
