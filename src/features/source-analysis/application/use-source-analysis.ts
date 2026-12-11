import { useEffect, useState } from "react";
import type { SourceAnalysis, SourceAnalyzer } from "../domain/source-analysis";

export const ANALYSIS_DELAY_MS = 350;

const browserAnalyzer: SourceAnalyzer = {
  async analyze(source) {
    const { javaSourceAnalyzer } =
      await import("../infrastructure/java-source-analyzer");
    return javaSourceAnalyzer.analyze(source);
  },
};

export type LiveSourceAnalysis = {
  pending: boolean;
  result: SourceAnalysis | null;
};

export function useSourceAnalysis(
  source: string,
  analyzer: SourceAnalyzer = browserAnalyzer,
): LiveSourceAnalysis {
  const [completed, setCompleted] = useState<{
    source: string;
    result: SourceAnalysis;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      let result: SourceAnalysis;
      try {
        result = await analyzer.analyze(source);
      } catch {
        result = {
          status: "invalid",
          classes: [],
          diagnostics: [
            {
              code: "analysis-unavailable",
              severity: "error",
              message:
                "Source analysis is unavailable. Edit the source to retry, or reload the page.",
              location: null,
            },
          ],
        };
      }
      if (!cancelled) setCompleted({ source, result });
    }, ANALYSIS_DELAY_MS);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [source, analyzer]);

  // Never present a previous revision's declarations as results for current editor text.
  const pending = completed?.source !== source;
  return { pending, result: pending ? null : completed.result };
}
