export type HeroPlaybackState = {
  activeIndex: number;
  previousIndex: number | null;
  manuallyPaused: boolean;
  entryHeld: boolean;
  pauseOnEntryIndex: number | null;
};

export type HeroPlaybackAction =
  | { type: "select"; index: number; count: number }
  | { type: "policy"; index: number | null }
  | { type: "toggle" }
  | { type: "clear-previous" };

export const initialHeroPlayback: HeroPlaybackState = {
  activeIndex: 0,
  previousIndex: null,
  manuallyPaused: false,
  entryHeld: false,
  pauseOnEntryIndex: null,
};

export function heroPlaybackReducer(state: HeroPlaybackState, action: HeroPlaybackAction): HeroPlaybackState {
  switch (action.type) {
    case "select": {
      const index = (action.index + action.count) % action.count;
      // Selecting the current slide must not re-arm a hold released with Play.
      if (index === state.activeIndex) return state;
      return {
        ...state,
        previousIndex: state.activeIndex,
        activeIndex: index,
        entryHeld: index === state.pauseOnEntryIndex,
      };
    }
    case "policy":
      if (action.index === state.pauseOnEntryIndex) return state;
      return {
        ...state,
        pauseOnEntryIndex: action.index,
        entryHeld: action.index === state.activeIndex,
      };
    case "toggle":
      return state.manuallyPaused || state.entryHeld
        ? { ...state, manuallyPaused: false, entryHeld: false }
        : { ...state, manuallyPaused: true };
    case "clear-previous":
      return { ...state, previousIndex: null };
  }
}
