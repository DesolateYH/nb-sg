/**
 * 挂状态结果分类与文案 —— 把 applyStatus 的静默拒绝变成可观测数据。
 *
 * 为什么单独一层：applyStatus 对所有坏输入都 `return`，调用方看不出「没挂上」
 * 是因为 id 不认识、时长无效还是目标容器只读。调试面板与战斗日志只需要一个
 * 逐条分类，不需要重新挂一遍状态。本层只读输入、不调 applyStatus，
 * 判据逐条对齐 applyStatus 的守门顺序；两端现算，不进协议、不进存档。
 *
 * ⚠ 文案是 run5 蓝图下的 demo 自创内容。
 */
import { STATUSES } from './status'

export type ApplyVerdict =
  | 'applied' | 'bad-list' | 'bad-entry' | 'unknown-id' | 'bad-duration' | 'read-only'

const VERDICT_TEXT: Readonly<Record<ApplyVerdict, string>> = Object.freeze({
  applied: '已生效',
  'bad-list': '状态列表不可用',
  'bad-entry': '效果条目不完整',
  'unknown-id': '未知状态',
  'bad-duration': '时长无效',
  'read-only': '目标状态只读',
})

/** 未知 verdict（含原型链键）不泄漏对象源码，给可读兜底 */
export function applyVerdictText(verdict: string): string {
  if (!Object.prototype.hasOwnProperty.call(VERDICT_TEXT, verdict)) return '未分类'
  return VERDICT_TEXT[verdict as ApplyVerdict]
}

function extensible(value: unknown): boolean {
  if (value === null || (typeof value !== 'object' && typeof value !== 'function')) return false
  return Object.isExtensible(value as object)
}

/**
 * 单条 applies 会落在哪一类。顺序与 applyStatus 的守门一致：
 * 先容器、再条目形状、再 id、再时长，最后看同名条目是否只读。
 */
export function classifyApply(list: unknown, apply: unknown): ApplyVerdict {
  if (!Array.isArray(list)) return 'bad-list'
  if (!extensible(list)) return 'read-only'
  if (!apply || typeof apply !== 'object') return 'bad-entry'
  const a = apply as { id?: unknown; duration?: unknown }
  if (typeof a.id !== 'string') return 'bad-entry'
  if (!Object.prototype.hasOwnProperty.call(STATUSES, a.id)) return 'unknown-id'
  if (!Number.isFinite(a.duration) || (a.duration as number) <= 0) return 'bad-duration'
  const cur = list.find((s) => s != null && typeof s === 'object' && s.id === a.id)
  if (cur && !extensible(cur)) return 'read-only'
  return 'applied'
}

export interface ApplyReportRow {
  index: number
  id: string
  verdict: ApplyVerdict
  text: string
  /** true = 新增一条状态；false = 同名刷新（或该条被拒绝） */
  fresh: boolean
}

export interface ApplyReport {
  rows: ApplyReportRow[]
  /** 被接受的条目数（含刷新） */
  applied: number
  /** 真正新增的状态条数，恒等于真实 applyStatus 批量执行后的净增量 */
  added: number
  refused: number
  ok: boolean
}

/**
 * 逐条分类一批 applies；坏 applies 容器本身记成一行 bad-list。
 *
 * `applied` 是「接受」而不是「新增」：同名状态在 applyStatus 里是就地刷新，
 * 不会让列表变长。批量里重复 id 也一样，第二条是刷新第一条新增的那条。
 * 所以逐行按「原列表已有的 id + 前面几条新增的 id」判 fresh，
 * 让 added 与真实批量执行后的净增量一致。
 */
export function statusApplyReport(list: unknown, applies: unknown): ApplyReport {
  if (!Array.isArray(applies)) {
    return {
      rows: [{ index: -1, id: '', verdict: 'bad-list', text: applyVerdictText('bad-list'), fresh: false }],
      applied: 0, added: 0, refused: 1, ok: false,
    }
  }
  const seen = new Set<string>()
  if (Array.isArray(list)) {
    for (const s of list) if (s && typeof s === 'object' && typeof s.id === 'string') seen.add(s.id)
  }
  const rows: ApplyReportRow[] = applies.map((a, index) => {
    const verdict = classifyApply(list, a)
    const id = a && typeof a === 'object' && typeof (a as any).id === 'string' ? (a as any).id : ''
    const fresh = verdict === 'applied' && !seen.has(id)
    if (verdict === 'applied') seen.add(id)
    return { index, id, verdict, text: applyVerdictText(verdict), fresh }
  })
  const applied = rows.filter((r) => r.verdict === 'applied').length
  const added = rows.filter((r) => r.fresh).length
  return { rows, applied, added, refused: rows.length - applied, ok: applied === rows.length }
}

/** 一行总览：只报数，不重复逐行文案 */
export function statusApplySummaryText(report: ApplyReport): string {
  return `已挂 ${report.applied} 条（新增 ${report.added}），忽略 ${report.refused} 条`
}
