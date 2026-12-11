import { useEffect, useReducer, useRef } from "react";
import type { ExecutionAdapter, SimulationResult } from "../domain/execution";
import { INITIAL_TIMELINE, timelineReducer } from "./timeline-state";

const browserSimulator: ExecutionAdapter = {
  async simulate(source) {
    const { javaSimulator } = await import("../infrastructure/java-simulator");
    return javaSimulator.simulate(source);
  },
};

export function useExecution(
  source: string,
  adapter: ExecutionAdapter = browserSimulator,
) {
  const [state, dispatch] = useReducer(timelineReducer, INITIAL_TIMELINE);
  const request = useRef(0);
  const stale = state.source !== null && state.source !== source;
  const playing = state.playing && !stale;
  const total = Math.max(0, (state.result?.steps.length ?? 0) - 1);

  useEffect(
    () => () => {
      request.current++;
    },
    [],
  );
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(
      () => dispatch({ type: "tick" }),
      1000 / state.speed,
    );
    return () => clearInterval(timer);
  }, [playing, state.speed]);

  async function run() {
    const id = ++request.current;
    dispatch({ type: "start", source });
    let result: SimulationResult;
    try {
      result = await adapter.simulate(source);
    } catch {
      result = {
        status: "blocked",
        steps: [],
        diagnostics: [
          {
            kind: "invalid",
            message:
              "The simulator is unavailable. Try Run again or reload the page.",
            location: null,
          },
        ],
      };
    }
    if (id === request.current) dispatch({ type: "complete", result });
  }

  function reset() {
    request.current++;
    dispatch({ type: "reset" });
  }
  return {
    ...state,
    stale,
    playing,
    total,
    run,
    reset,
    step: state.result?.steps[state.index] ?? null,
    canBack: !state.running && state.index > 0,
    canForward: !state.running && state.index < total,
    seek: (index: number) => dispatch({ type: "seek", index }),
    togglePlay: () => {
      if (!stale && !state.running) dispatch({ type: "play" });
    },
    setSpeed: (speed: number) => dispatch({ type: "speed", speed }),
    pause: () => dispatch({ type: "pause" }),
  };
}

export type ExecutionController = ReturnType<typeof useExecution>;
