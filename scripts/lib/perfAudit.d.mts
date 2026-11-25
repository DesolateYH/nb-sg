export interface PerfAudit {
  ok: boolean
  runs: number
  mismatch: string[]
}

export function perfAudit(runs?: number): PerfAudit
