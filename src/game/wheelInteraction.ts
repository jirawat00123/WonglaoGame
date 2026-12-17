import type { DrawHistory, WheelRound } from "./wheelEngine";

export type WheelPhase =
  | "idle"
  | "spinning"
  | "flashing"
  | "zoomIn"
  | "resultZoomed"
  | "fadeOut"
  | "zoomOut"
  | "resultReady";

export type PreparedSpin = {
  winnerIndex: number;
  result: WheelRound;
  rotation: number;
  drawHistory: DrawHistory;
};

export type WheelGameState = {
  phase: WheelPhase;
  winnerIndex: number;
  result: WheelRound | null;
  rotation: number;
  drawHistory: DrawHistory;
  isZoomed: boolean;
};

export type WheelGameAction =
  | { type: "SPIN"; prepared: PreparedSpin; reducedMotion: boolean }
  | { type: "ZOOM_OUT" }
  | { type: "ANIMATION_END"; expectedPhase: WheelPhase };

export const initialWheelGameState: WheelGameState = {
  phase: "idle",
  winnerIndex: -1,
  result: null,
  rotation: 0,
  drawHistory: {},
  isZoomed: false,
};

/**
 * The center hub is the only game input.
 * A spin from the zoomed result state keeps the wheel enlarged and starts
 * immediately. Tapping elsewhere fades the result first, then zooms the wheel out.
 */
export function wheelGameReducer(state: WheelGameState, action: WheelGameAction): WheelGameState {
  switch (action.type) {
    case "SPIN": {
      const canStart =
        state.phase === "idle" || state.phase === "resultZoomed" || state.phase === "resultReady";
      if (!canStart) return state;

      return {
        ...action.prepared,
        phase: action.reducedMotion ? "resultReady" : "spinning",
        isZoomed: action.reducedMotion ? true : state.isZoomed,
      };
    }
    case "ZOOM_OUT": {
      if ((state.phase !== "resultZoomed" && state.phase !== "resultReady") || !state.isZoomed) {
        return state;
      }
      return { ...state, phase: "fadeOut", isZoomed: true };
    }
    case "ANIMATION_END": {
      if (state.phase !== action.expectedPhase) return state;

      if (state.phase === "spinning") {
        return { ...state, phase: "flashing" };
      }

      if (state.phase === "flashing") {
        if (state.isZoomed) {
          return { ...state, phase: "resultZoomed" };
        }
        return { ...state, phase: "zoomIn", isZoomed: true };
      }

      if (state.phase === "zoomIn") {
        return { ...state, phase: "resultZoomed", isZoomed: true };
      }

      if (state.phase === "fadeOut") {
        return { ...state, phase: "zoomOut", isZoomed: false };
      }

      if (state.phase === "zoomOut") {
        return { ...state, phase: "idle", result: null, isZoomed: false };
      }

      return state;
    }
  }
}
