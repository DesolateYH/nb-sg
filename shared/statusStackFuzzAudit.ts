/**
 * 状态叠层 fuzz 不变量审计 —— 把 G21 全套约束做成一份可复跑、可证伪的报告。
 *
 * 为什么值得单独一层：fuzz 的「确定性 / 全有限」若只靠自己报告自己，坏 seed
 * 与坏参数一样会给出全绿。这份报告每次真跑生成、叠层、读取、呈现与多种子对照，
 * 并对注入参数先做 sanity 校验；喂坏 seed / count 必须报红。
 * 纯派生：场景只用本地新对象，不进协议、不进存档。
 */
import { STATUSES } from './status'
import type { StackOp } from './statusStackFuzz'
import { statusFuzz, runStatusOps, statusFuzzSweep } from './statusStackFuzz'
import {
  statusFuzzCoverage, statusFuzzReaderCheck, statusFuzzViewCheck,
} from './statusStackFuzzIntegration'
import {
  fuzzSummaryText, fuzzCoverageText, fuzzReaderText,
} from './statusStackFuzzView'

export interface FuzzAuditInput { seed: number; count: number }
export interface FuzzAuditRow { name: string; ok: boolean; detail: string }
export interface FuzzAuditReport { ok: boolean; rows: FuzzAuditRow[]; failures: string[] }

function realInput(): FuzzAuditInput {
  return { seed: 7, count: 60 }
}

export function statusStackFuzzAudit(
  input: FuzzAuditInput = realInput(),
): FuzzAuditReport {
  const rows: FuzzAuditRow[] = []
  const add = (name: string, ok: boolean, detail: string): void => {
    rows.push({ name, ok, detail })
  }
  const { seed, count } = input

  add('params-sane',
    Number.isFinite(seed) && Number.isInteger(seed) && seed >= 0
      && Number.isFinite(count) && Number.isInteger(count) && count > 0 && count <= 1000,
    `seed=${seed} count=${count}`)

  const report = statusFuzz(seed, count)
  add('fuzz-deterministic',
    report.deterministic && report.allFinite && report.ops.length === Math.floor(count),
    `ops=${report.ops.length} det=${report.deterministic} finite=${report.allFinite}`)

  const coverage = statusFuzzCoverage(seed, count)
  add('ids-from-catalog',
    coverage.ids.length > 0
      && coverage.ids.every((id) => Object.prototype.hasOwnProperty.call(STATUSES, id))
      && coverage.effects.every((e) => typeof e === 'string' && e.length > 0),
    `ids=${coverage.ids.length} effects=${coverage.effects.length}`)

  const reader = statusFuzzReaderCheck(seed, count)
  add('reader-safe',
    reader.cloneOk && reader.knownOk
      && Number.isFinite(reader.moveMul) && Number.isFinite(reader.damageTakenMul),
    `clone=${reader.cloneOk} known=${reader.knownOk}`)

  const view = statusFuzzViewCheck(seed, count)
  const texts = [...view.texts, fuzzSummaryText(report),
    fuzzCoverageText(coverage), fuzzReaderText(reader)]
  add('view-safe',
    texts.every((t) => t.length > 0 && !t.includes('NaN') && !t.includes('undefined')),
    `texts=${texts.length}`)

  const hostile: Record<string, unknown> = { kind: 'apply', duration: 5 }
  Object.defineProperty(hostile, 'id', { enumerable: true, get() { throw new Error('bad id') } })
  let threw = false
  try { runStatusOps([hostile as unknown as StackOp]) } catch { threw = true }
  add('hostile-guard',
    !threw && statusFuzzSweep([NaN, Infinity], count).length === 0,
    `threw=${threw}`)

  const extreme = statusFuzz(1e308, 1e308)
  add('extreme-guard',
    extreme.deterministic && extreme.allFinite && Number.isInteger(extreme.ops.length),
    `ops=${extreme.ops.length}`)

  const sweep = statusFuzzSweep([seed, seed + 1], count)
  add('sweep-consistent',
    sweep.length === 2 && sweep.every((r) => r.report.deterministic
      && r.report.allFinite && r.seed >= 0),
    `rows=${sweep.length}`)

  const snap = (): string => JSON.stringify({
    report: statusFuzz(seed, count),
    reader: statusFuzzReaderCheck(seed, count),
    view: statusFuzzViewCheck(seed, count),
  })
  add('determinism', snap() === snap(), 'two identical snapshots')

  const failures = rows.filter((r) => !r.ok).map((r) => `${r.name}: ${r.detail}`)
  return { ok: failures.length === 0, rows, failures }
}
