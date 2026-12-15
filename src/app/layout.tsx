import type { Metadata } from "next";
import "./globals.css";
import "@/components/memory/memory-visualization.css";
import "@/components/editor/execution-highlight.css";
import "@/components/examples/example-picker.css";

export const metadata: Metadata = {
  title: "Java-under-hood · Java, made visible",
  description:
    "Explore Java objects, references, stack frames, and static state through a bounded educational simulation.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
