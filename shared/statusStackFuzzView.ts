/**
 * 状态叠层 fuzz 呈现层 —— 把 fuzz 报告翻成判定、种子与逐行总览。
 * 纯派生：不存状态，计数一律来自 fuzz / 集成层现算；坏输入给空串，
 * 不把 NaN / undefined 写进界面。不进协议、不进存档。
 *
 * ⚠ 文案格式是 run5 蓝图下的 demo 自创内容。
 */
import {
  statusFuzzSweep, type StatusFuzzReport,
} from './statusStackFuzz'
import type { FuzzCoverage, FuzzReaderCheck } from './statusStackFuzzIntegration'

/** 一致性判定；非布尔给空串 */
export function fuzzVerdictText(ok: boolean): string {
  if (typeof ok !== 'boolean') return ''
  return ok ? '两次叠层一致' : '两次叠层不一致'
}

/** 种子文案；只接受非负有限整数 */
export function fuzzSeedText(seed: number): string {
  if (!Number.isFinite(seed) || !Number.isInteger(seed) || seed < 0) return ''
  return `种子 ${seed}`
}

function validReport(r: unknown): r is StatusFuzzReport {
  if (!r || typeof r !== 'object') return false
  const o = r as StatusFuzzReport
  return Array.isArray(o.ops) && Number.isFinite(o.remaining)
    && Number.isFinite(o.ticks) && Number.isFinite(o.applied)
    && typeof o.deterministic === 'boolean'
}

/** 单份报告总览；坏报告给空串 */
export function fuzzSummaryText(report: StatusFuzzReport): string {
  if (!validReport(report)) return ''
  return `${report.ops.length} 步 · 叠层 ${report.remaining} 条 · 跳 ${report.ticks} · ${fuzzVerdictText(report.deterministic)}`
}

/** 覆盖文案；坏覆盖给空串 */
export function fuzzCoverageText(coverage: FuzzCoverage): string {
  if (!coverage || !Array.isArray(coverage.ids) || !Array.isArray(coverage.effects)) return ''
  return `覆盖 ${coverage.ids.length} 种异常 / ${coverage.effects.length} 类效果`
}

/** 读取检查文案；坏检查或非有限倍率给空串 */
export function fuzzReaderText(check: FuzzReaderCheck): string {
  if (!check || typeof check !== 'object') return ''
  if (!Number.isFinite(check.count) || !Number.isFinite(check.moveMul)
    || !Number.isFinite(check.damageTakenMul)) return ''
  return `${check.count} 条 · 移速 ×${check.moveMul.toFixed(2)} · 受伤 ×${check.damageTakenMul.toFixed(2)} · ${check.cloneOk && check.knownOk ? '读取正常' : '读取异常'}`
}

export interface FuzzReportRowView { seed: number; text: string }

/** 多种子报告行；坏种子表给空 */
export function fuzzReportRows(seeds: readonly number[], count: number): FuzzReportRowView[] {
  return statusFuzzSweep(seeds, count).map((r) => ({ seed: r.seed, text: fuzzSummaryText(r.report) }))
}
