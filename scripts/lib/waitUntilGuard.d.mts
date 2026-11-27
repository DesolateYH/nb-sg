export declare const DEFAULT_INTERVAL_MS: number
export declare const MIN_INTERVAL_MS: number
export declare const AUDIT_MAX_PROBES: number
export declare function safeIntervalMs(value: unknown, fallback?: number): number
export declare function waitPlan(ms: number, intervalMs: unknown): { interval: number; probes: number; guarded: boolean }
export declare function waitPlanText(plan: unknown): string
export declare function auditWaitGuards(samples: readonly unknown[]): { ok: boolean; anomalies: Array<{ index: number; reason: string; [k: string]: unknown }> }
export declare function waitGuardSelfCheck(): { ok: boolean; samples: number; anomalies: Array<{ index: number; reason: string; [k: string]: unknown }> }
