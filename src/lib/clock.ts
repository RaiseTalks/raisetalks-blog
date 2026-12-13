import { useSyncExternalStore } from "react";

// Browser-only readings for the client leaves of the Mascot Contest page. The site is a static export rebuilt
// once a day, so anything that depends on the time or on the address is worked out in the browser, never at build.

const MINUTE = 60_000;

function everyMinute(onTick: () => void) {
  const id = window.setInterval(onTick, MINUTE);
  return () => window.clearInterval(id);
}

function nowToTheMinute(): number {
  // Local preview only: ?now=2027-01-08 shows the page as it will look on that day.
  if (process.env.NODE_ENV !== "production") {
    const at = Date.parse(new URLSearchParams(window.location.search).get("now") ?? "");
    if (!Number.isNaN(at)) return at;
  }
  return Math.floor(Date.now() / MINUTE) * MINUTE;
}

/** The current time in ms, updated every minute. null on the server and while the page hydrates. */
export function useNow(): number | null {
  return useSyncExternalStore(everyMinute, nowToTheMinute, () => null);
}

const never = () => () => {};

/** The page's query string ("?entry=..."). "" on the server and while the page hydrates. */
export function useSearch(): string {
  return useSyncExternalStore(never, () => window.location.search, () => "");
}
