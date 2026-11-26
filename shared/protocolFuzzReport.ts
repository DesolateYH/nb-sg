/**
 * 畸形报文 fuzz 报表的展示层。
 *
 * 只把 protocolFuzzGen 已有的 FuzzSummary / CheckResult 拼成可读的计数行、
 * 判决文案与报表行：不重新生成帧、不重新解析、不改 `shared/protocol.ts`。
 * 五类畸形名沿用生成器头部的术语（错误类型 / 原型链键 / 超界·NaN 数值 /
 * 截断 JSON / 错误消息形状）；数值坏掉时显示占位符，不把 NaN 印进报表。
 */
import {
  FUZZ_CATEGORIES,
  type CheckResult,
  type FuzzCategory,
  type FuzzSummary,
} from './protocolFuzzGen'

/** 类别中文名表：自有键 + 冻结，未知类别（含原型链键）返回空串。 */
const CATEGORY_LABELS: Readonly<Record<FuzzCategory, string>> = Object.freeze({
  'bad-type': '错误类型',
  'proto-key': '原型链键',
  oversize: '超界/NaN 数值',
  truncated: '截断 JSON',
  'wrong-shape': '错误消息形状',
})

export interface FuzzCategoryRow {
  /** 原样类别 id，如 'proto-key' */
  category: string
  /** 中文类别名，未知类别为空串 */
  label: string
  /** 可读计数：非负安全整数直接显示，坏值显示 '—' */
  count: string
  /** 已经拼好的「类别：N 帧」一句 */
  text: string
}

/** 计数守门：只有非负安全整数才是可读计数。 */
function isCount(v: unknown): v is number {
  return typeof v === 'number' && Number.isSafeInteger(v) && v >= 0
}

/** 类别中文名；未知 id（含 toString / __proto__ 等原型链键）返回空串。 */
export function fuzzCategoryLabel(category: unknown): string {
  if (typeof category !== 'string') return ''
  if (!Object.prototype.hasOwnProperty.call(CATEGORY_LABELS, category)) return ''
  return CATEGORY_LABELS[category as FuzzCategory] as string
}

/** 一类畸形的可读计数行；未知类别返回 null，坏计数显示占位符。 */
export function fuzzCategoryRow(category: unknown, count: unknown): FuzzCategoryRow | null {
  const label = fuzzCategoryLabel(category)
  if (label === '') return null
  const c = isCount(count) ? String(count) : '—'
  return Object.freeze({
    category: category as string,
    label,
    count: c,
    text: `${label}：${c} 帧`,
  })
}

/** 从 FuzzSummary.categories 现算五行，顺序与 FUZZ_CATEGORIES 一致；坏 summary 返回空行。 */
export function fuzzCategoryRows(summary: FuzzSummary): readonly FuzzCategoryRow[] {
  if (!summary || typeof summary !== 'object' || !summary.categories || typeof summary.categories !== 'object') {
    return Object.freeze([])
  }
  const rows: FuzzCategoryRow[] = []
  for (const cat of FUZZ_CATEGORIES) {
    const row = fuzzCategoryRow(cat, summary.categories[cat])
    if (row) rows.push(row)
  }
  return Object.freeze(rows)
}

/** 单帧判决：抛异常 > 结果脏 > 期望拒帧却放行 > 干净。 */
export function fuzzCheckVerdict(res: CheckResult): string {
  if (!res || typeof res !== 'object') return ''
  if (res.threw === true) return '异常：解析抛异常'
  if (res.safe !== true) return '异常：结果形状脏'
  if (res.unexpectedAccept === true) return '异常：期望拒帧却放行'
  return '干净'
}

/** 整批判决：无违例且无抛异常为「干净」，否则报出违例数与抛异常数。 */
export function fuzzSummaryVerdict(summary: FuzzSummary): string {
  if (!summary || typeof summary !== 'object') return ''
  const v = summary.violations
  // 坏 throws / 非数组 violations 不能退化成「零违例」——那会把脏报表印成「干净」。
  if (!Array.isArray(v) || !isCount(summary.throws)) return '异常：报表计数无效，无法判定'
  const n = v.length
  const t = summary.throws
  if (n === 0 && t === 0) return '干净：全帧拒收、无异常、无脏结果'
  return `异常：${n} 个违例（其中抛异常 ${t}）`
}

/** 报表标题：seed 与总帧数；坏值显示占位符。 */
export function fuzzReportTitle(summary: FuzzSummary): string {
  const seed = summary && isCount(summary.seed) ? String(summary.seed >>> 0) : '—'
  const total = summary && isCount(summary.total) ? String(summary.total) : '—'
  return `=== 畸形报文 fuzz（seed ${seed}、${total} 帧）===`
}

/** 完整报表：标题 + 五类计数行 + 整批判决 + 逐条违例。 */
export function fuzzReportLines(summary: FuzzSummary): readonly string[] {
  const lines: string[] = [fuzzReportTitle(summary)]
  for (const row of fuzzCategoryRows(summary)) lines.push(row.text)
  lines.push(fuzzSummaryVerdict(summary))
  const violations = summary && Array.isArray(summary.violations) ? summary.violations : []
  for (const v of violations) lines.push(`  ${v.id}：${fuzzCheckVerdict(v)}`)
  return Object.freeze(lines)
}
