import { useSyncExternalStore } from "react";

let current = "game";
const listeners = new Set();
const notify = () => listeners.forEach((l) => l());

export const scene = {
  set(next) {
    if (current === next) return;
    current = next;
    notify();
  },
  get() {
    return current;
  },
  subscribe(l) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
};

export function useScene() {
  return useSyncExternalStore(scene.subscribe, scene.get, () => "game");
}
