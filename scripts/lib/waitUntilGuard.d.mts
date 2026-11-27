export declare const DEFAULT_INTERVAL_MS: number
export declare const MIN_INTERVAL_MS: number
export declare function safeIntervalMs(value: unknown, fallback?: number): number
export declare function waitPlan(ms: number, intervalMs: unknown): { interval: number; probes: number; guarded: boolean }
export declare function waitPlanText(plan: unknown): string
