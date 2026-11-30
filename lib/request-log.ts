import { useSyncExternalStore } from "react";

let log: string[] = [];
const empty: string[] = [];
const listeners = new Set<() => void>();

/** fetch wrapper that records the call in the request log. Use for every Spotify API request. */
export function spotifyFetch(url: string, init?: RequestInit) {
  const res = fetch(url, init);
  const method = (init?.method ?? "GET").toUpperCase();
  const body = typeof init?.body === "string" ? ` ${init.body}` : "";
  const line = `[${new Date().toLocaleString()}] ${method} ${url}${body}`;
  const i = log.length;
  const set = (status: string) => {
    log = log.with(i, `${line} (RESPONSE: ${status})`);
    listeners.forEach((l) => l());
  };
  log = [...log, `${line} (RESPONSE: pending)`];
  listeners.forEach((l) => l());
  res.then((r) => set(String(r.status)), () => set("network error"));
  return res;
}

export function useRequestLog() {
  return useSyncExternalStore(
    (cb) => (listeners.add(cb), () => void listeners.delete(cb)),
    () => log,
    () => empty,
  );
}
