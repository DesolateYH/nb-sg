export function waitUntil<T>(
  probe: () => Promise<T>,
  pred: (v: T) => boolean,
  ms?: number,
  sleep?: (ms: number) => Promise<void>,
  intervalMs?: number,
): Promise<T | null>
