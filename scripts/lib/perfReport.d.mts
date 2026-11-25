import type { PerfArgs } from './perfArgs.mjs'

export interface PerfReportRow {
  name: string
  value: string
  limit: string
  ok: boolean
  gate: boolean
}

export interface PerfMetrics {
  tickHz: number
  deliveredHz: number
  cpuPct: number
  msgsPerSec: number
  kbPerSec: number
  rawKbPerSec: number
  ratio: number
  gap: { p50: number; p95: number; max: number; bunched: number }
  frame: { p50: number; p95: number; max: number; n: number }
  block: { perSec: number; count: number }
}

export interface PerfReportMeta {
  roomSize: number
  wallMs: number
  tickRate: number
}

export function perfReportRows(m: PerfMetrics, opt: PerfArgs): PerfReportRow[]

export function perfFailedCount(rows: readonly PerfReportRow[]): number

export function perfReportText(
  m: PerfMetrics, opt: PerfArgs, meta: PerfReportMeta,
): string
