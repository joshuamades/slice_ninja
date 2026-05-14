import { useSyncExternalStore } from "react";

const state = { count: 0 };
const listeners = new Set();
const notify = () => listeners.forEach((l) => l());

export const progress = {
  add() {
    state.count += 1;
    notify();
  },
  reset() {
    if (state.count === 0) return;
    state.count = 0;
    notify();
  },
  get() {
    return state.count;
  },
  subscribe(l) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
};

export function useCaughtCount() {
  return useSyncExternalStore(progress.subscribe, progress.get, () => 0);
}
