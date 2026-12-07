"use client";

import { useSyncExternalStore } from "react";
import { kampalaDate } from "./dates";

// Both hooks return null on the server and during hydration, so a prerendered
// page never bakes in a stale date or someone else's name.

function subscribeClock(onChange: () => void) {
  const id = setInterval(onChange, 30_000);
  return () => clearInterval(id);
}

/** Today's Kampala day key; rolls over at midnight EAT while the page is open. */
export function useToday(): string | null {
  return useSyncExternalStore(subscribeClock, () => kampalaDate(), () => null);
}

const NAME_KEY = "breakfast-board:name";
const NAME_EVENT = "breakfast-board:name-change";

function subscribeName(onChange: () => void) {
  window.addEventListener(NAME_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(NAME_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/**
 * The name for this device ("" if none). Null before hydration.
 * With remember: false the name lasts only for this browser session.
 */
export function useStoredName(): [string | null, (name: string, opts?: { remember?: boolean }) => void] {
  const name = useSyncExternalStore(
    subscribeName,
    () => localStorage.getItem(NAME_KEY) ?? sessionStorage.getItem(NAME_KEY) ?? "",
    () => null,
  );
  const setName = (next: string, { remember = true }: { remember?: boolean } = {}) => {
    localStorage.removeItem(NAME_KEY);
    sessionStorage.removeItem(NAME_KEY);
    if (next) (remember ? localStorage : sessionStorage).setItem(NAME_KEY, next);
    window.dispatchEvent(new Event(NAME_EVENT));
  };
  return [name, setName];
}
