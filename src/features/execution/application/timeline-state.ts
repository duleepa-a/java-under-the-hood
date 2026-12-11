import type { SimulationResult } from "../domain/execution";

export type TimelineState = {
  source: string | null;
  result: SimulationResult | null;
  index: number;
  playing: boolean;
  speed: number;
  running: boolean;
};
export const INITIAL_TIMELINE: TimelineState = {
  source: null,
  result: null,
  index: 0,
  playing: false,
  speed: 1,
  running: false,
};
export type TimelineAction =
  | { type: "start"; source: string }
  | { type: "complete"; result: SimulationResult }
  | { type: "seek"; index: number }
  | { type: "play" }
  | { type: "pause" }
  | { type: "tick" }
  | { type: "speed"; speed: number }
  | { type: "reset" };

export function timelineReducer(
  state: TimelineState,
  action: TimelineAction,
): TimelineState {
  const last = Math.max(0, (state.result?.steps.length ?? 0) - 1);
  switch (action.type) {
    case "start":
      return {
        ...INITIAL_TIMELINE,
        speed: state.speed,
        source: action.source,
        running: true,
      };
    case "complete":
      return {
        ...state,
        result: action.result,
        index: 0,
        running: false,
        playing: false,
      };
    case "seek":
      return {
        ...state,
        index: Math.max(0, Math.min(last, action.index)),
        playing: false,
      };
    case "play":
      return last > state.index ? { ...state, playing: !state.playing } : state;
    case "pause":
      return { ...state, playing: false };
    case "tick": {
      if (!state.playing) return state;
      const index = Math.min(last, state.index + 1);
      return { ...state, index, playing: index < last };
    }
    case "speed":
      return [0.5, 1, 2].includes(action.speed)
        ? { ...state, speed: action.speed }
        : state;
    case "reset":
      return { ...INITIAL_TIMELINE, speed: state.speed };
  }
}
