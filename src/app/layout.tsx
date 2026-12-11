import type { Metadata } from "next";
import "./globals.css";
import "@/components/memory/memory-visualization.css";
import "@/components/editor/execution-highlight.css";

export const metadata: Metadata = {
  title: "JVM Lens · Java, made visible",
  description:
    "Explore Java memory concepts in a clear, educational workspace. Phase 1 frontend preview.",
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
