"use client";

import { useSyncExternalStore } from "react";
import type { LayerId } from "@/content/stack";

/*
 * The layer pinned in the stack figure. The figure sets it; featured work
 * further down the page reads it. It is also mirrored onto <main> as
 * `data-pinned-layer`, so dimming the other cards is plain CSS.
 */
let pinned: LayerId | null = null;
const listeners = new Set<() => void>();

export function setPinnedLayer(next: LayerId | null) {
  if (next === pinned) return;
  pinned = next;
  const main = document.getElementById("main");
  if (main) {
    if (next) main.dataset.pinnedLayer = next;
    else delete main.dataset.pinnedLayer;
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function usePinnedLayer() {
  return useSyncExternalStore(
    subscribe,
    () => pinned,
    () => null,
  );
}
