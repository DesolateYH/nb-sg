/**
 * 九域跨表体检 —— 把九域层的既有审计汇成一份报告，逐条带前缀、查确定性。
 *
 * worldAudit() 汇总的是旧六项（地标 / 普查 / 海岸 / 幽墟 / 商路 / 图志），
 * 九域格栅这一层（域界 / 九域 / 关隘 / 边界 / 跨域旅行 / 标记 / 事件）
 * 完全在它之外。这里不重写任何判据，也不碰旧报告的 six-key 形状：
 * 只调各子系统现成的审计，归一成同一份带前缀的问题清单，再独立采集两次
 * 验确定性。纯读取，不进协议、不进存档。
 */
import { worldBoundsAudit } from './worldBoundsAudit'
import { provinceAudit } from './provinces'
import { auditGateNetwork } from './gateNetwork'
import { auditBorders } from './borderSegments'
import { worldTravelAudit } from './worldTravel'
import { auditWorldMarkers, worldMarkers } from './worldMarkers'
import { auditWorldEvents } from './worldEvents'

/** 汇总顺序固定：前缀、报告、图例都按这个顺序，平手规则稳定。 */
export const CROSS_KEYS = [
  'bounds', 'province', 'gates', 'borders', 'travel', 'markers', 'events',
] as const
export type CrossKey = typeof CROSS_KEYS[number]

/** 中文前缀，问题清单里逐条带着，定位到具体子系统。 */
export const CROSS_PREFIX: Readonly<Record<CrossKey, string>> = {
  bounds: '域界', province: '九域', gates: '关隘', borders: '边界',
  travel: '跨域行', markers: '标记', events: '事件',
}

/** 可注入的分项：各子系统审计形状不一，先归一成这一种。 */
export interface CrossPartInput {
  ok?: boolean
  problems?: readonly string[]
  mismatch?: readonly string[]
  checked?: number
}

export type WorldCrossInput = Partial<Record<CrossKey, CrossPartInput>>

export interface CrossPartStatus {
  ok: boolean
  checked: number
}

export type WorldCrossParts = Record<CrossKey, CrossPartStatus>

/** 来源表一行：哪个子系统、什么前缀、多少检查项、是否通过。 */
export interface CrossSourceRow {
  key: CrossKey
  label: string
  checked: number
  ok: boolean
}

export interface WorldCrossReport {
  ok: boolean
  problems: string[]
  checked: number
  deterministic: boolean
  parts: WorldCrossParts
  sources: CrossSourceRow[]
}

function emptyParts(): WorldCrossParts {
  const parts = {} as WorldCrossParts
  for (const key of CROSS_KEYS) parts[key] = { ok: false, checked: 0 }
  return parts
}

type Collected = Omit<WorldCrossReport, 'deterministic'>

/** 归一：逐项带前缀收集问题，汇总计数与分项状态。未提供的分项视为跳过。 */
function collect(input: WorldCrossInput): Collected {
  const problems: string[] = []
  const parts = emptyParts()
  const sources: CrossSourceRow[] = []
  let checked = 0
  for (const key of CROSS_KEYS) {
    const part = input[key]
    if (part === undefined) continue
    const prefix = CROSS_PREFIX[key]
    if (!part || typeof part !== 'object') {
      problems.push(`${prefix}:输入非法`)
      continue
    }
    const ok = part.ok !== false
    const lines: string[] = []
    const addLines = (list: readonly string[] | undefined): void => {
      if (list === undefined) return
      if (!Array.isArray(list)) { lines.push('问题清单非法'); return }
      for (const p of list) {
        if (p === null || p === undefined) continue
        let text: string
        try { text = typeof p === 'string' ? p : String(p) } catch { continue }
        if (text.trim().length > 0) lines.push(text)
      }
    }
    addLines(part.problems)
    addLines(part.mismatch)
    if (!ok && lines.length === 0) lines.push('未通过')
    for (const line of lines) problems.push(`${prefix}:${line}`)
    const raw = part.checked
    const n = typeof raw === 'number' && Number.isFinite(raw) && raw > 0
      ? Math.min(Math.floor(raw), Number.MAX_SAFE_INTEGER) : 0
    checked = Math.min(checked + n, Number.MAX_SAFE_INTEGER)
    const status = { ok: lines.length === 0 ? ok : false, checked: n }
    parts[key] = status
    sources.push({ key, label: CROSS_PREFIX[key], ...status })
  }
  return { ok: problems.length === 0, problems, checked, parts, sources }
}

/**
 * 可注入的跨表体检：用来自证「前缀汇总 + 静默失败也不漏 + 确定性」三条契约。
 * 同一份输入独立收集两次，逐字相等才算确定。
 */
export function worldCrossAuditData(input: WorldCrossInput | null | undefined): WorldCrossReport {
  if (!input || typeof input !== 'object') {
    return {
      ok: false, problems: ['输入非法'], checked: 0,
      deterministic: false, parts: emptyParts(), sources: [],
    }
  }
  const first = collect(input)
  const second = collect(input)
  return { ...first, deterministic: JSON.stringify(first) === JSON.stringify(second) }
}

/** 从七个真实审计现取一份归一输入，不另抄任何计数常量。 */
function realInput(): WorldCrossInput {
  const bounds = worldBoundsAudit()
  const province = provinceAudit()
  const gates = auditGateNetwork()
  const borders = auditBorders()
  const travel = worldTravelAudit()
  const markers = auditWorldMarkers()
  const events = auditWorldEvents()
  const gateProblems: string[] = []
  if (!gates.connected) gateProblems.push('关隘图不连通')
  for (const id of gates.isolated) gateProblems.push(`孤立:${id}`)
  for (const pair of gates.duplicatePairs) gateProblems.push(`重复边:${pair}`)
  for (const id of gates.badGates) gateProblems.push(`坏关隘:${id}`)
  if (!gates.frozen) gateProblems.push('导出表未冻结')
  if (!gates.deterministic) gateProblems.push('算路不确定')
  const borderProblems: string[] = []
  if (borders.gates !== borders.segments) borderProblems.push('锚点反查不全')
  if (borders.uniqueIds !== borders.segments) borderProblems.push('边界 id 重复')
  if (!borders.allOnSegment) borderProblems.push('锚点不在段上')
  if (!borders.adjacentSides) borderProblems.push('两侧不相邻')
  const eventProblems: string[] = []
  if (!events.provincesKnown) eventProblems.push('域 key 未知')
  if (!events.kindsValid) eventProblems.push('事件类型非法')
  if (!events.periodsValid) eventProblems.push('周期非法')
  if (!events.windowsWithinPeriod) eventProblems.push('窗口越界')
  if (!events.deterministic) eventProblems.push('派生不确定')
  if (!events.badTickSafe) eventProblems.push('坏 tick 不安全')
  if (events.defs !== events.uniqueIds || events.defs !== events.uniqueProvinces) {
    eventProblems.push('事件 id 重复')
  }
  // 子审计自己的 ok 是最终判据：上面逐条展开可能漏掉它独有的失败条件
  // （例如 defs != 9），静默失败也必须报出，不能靠空问题清单蒙混过关。
  if (!events.ok && eventProblems.length === 0) eventProblems.push('未通过')
  return {
    bounds: {
      ok: bounds.ok, problems: bounds.failures, checked: bounds.rows.length,
    },
    province: {
      ok: province.ok, mismatch: province.mismatch, checked: province.count,
    },
    gates: {
      ok: gateProblems.length === 0, problems: gateProblems,
      checked: gates.nodes + gates.gates,
    },
    borders: {
      ok: borders.ok, problems: borderProblems, checked: borders.segments,
    },
    travel: {
      ok: travel.ok, mismatch: travel.mismatch, checked: travel.samples,
    },
    markers: {
      ok: markers.length === 0, problems: markers, checked: worldMarkers().length,
    },
    events: {
      ok: events.ok && eventProblems.length === 0,
      problems: eventProblems, checked: events.defs,
    },
  }
}

/** 真实九域报告：两次现取输入、逐字相等才算确定。 */
export function worldCrossAudit(): WorldCrossReport {
  const first = worldCrossAuditData(realInput())
  const second = worldCrossAuditData(realInput())
  const deterministic = first.deterministic
    && JSON.stringify(first) === JSON.stringify(second)
  return { ...first, ok: first.ok && deterministic, deterministic }
}

/** 体检摘要文案：状态、覆盖表数、检查项数、问题条数（最多列三条）。 */
export function worldCrossText(report: WorldCrossReport | null | undefined): string {
  if (!report || typeof report !== 'object' || !report.parts
    || !Array.isArray(report.problems)) return ''
  const status = report.ok && report.problems.length === 0 ? '通过' : '未通过'
  const detail = report.problems.length > 0
    ? `（${report.problems.slice(0, 3).join('；')}）` : ''
  const covered = Array.isArray(report.sources) ? report.sources.length : 0
  return `九域跨表体检：${status} · 覆盖 ${covered} 表 · 检查 ${report.checked} 项 · 问题 ${report.problems.length} 条${detail}`
}

export interface WorldCrossLegendRow {
  key: CrossKey
  label: string
  ok: boolean
  checked: number
  color: number
}

/** 图例色号是表现层标记、demo 自创，不参与任何判据。 */
const CROSS_LEGEND_COLORS: Readonly<Record<CrossKey, number>> = {
  bounds: 0x4a6f9c, province: 0x6b8e4e, gates: 0xc08a2e,
  borders: 0x8e5a8e, travel: 0x3f8c86, markers: 0xa85a4a, events: 0x5a6fa8,
}

/** 图例七行，状态与计数取自报告分项；每次返回新数组，坏报告空数组。 */
export function worldCrossLegend(
  report: WorldCrossReport | null | undefined,
): WorldCrossLegendRow[] {
  if (!report || typeof report !== 'object' || !report.parts
    || typeof report.parts !== 'object') return []
  return CROSS_KEYS.map((key) => {
    const part = report.parts[key]
    return {
      key,
      label: CROSS_PREFIX[key],
      ok: !!part && part.ok === true,
      checked: part && Number.isFinite(part.checked) ? part.checked : 0,
      color: CROSS_LEGEND_COLORS[key],
    }
  })
}

/**
 * R5 元审计：报告、来源表、图例、文案之间交叉核对，确保「说通过」与
 * 「七行来源一致、图例状态与分项一致、文案可读」彼此不打架。可注入坏报告
 * 自证；不重写任何子系统的判据，纯读取。
 */
export interface WorldCrossSelfInput {
  report?: WorldCrossReport | null
}

export interface WorldCrossSelfAudit {
  ok: boolean
  problems: string[]
  checked: number
  deterministic: boolean
}

export function worldCrossSelfAuditData(
  input: WorldCrossSelfInput | null | undefined,
): WorldCrossSelfAudit {
  if (!input || typeof input !== 'object') {
    return { ok: false, problems: ['输入非法'], checked: 0, deterministic: false }
  }
  const report = input.report ?? worldCrossAudit()
  if (!report || typeof report !== 'object' || !report.parts
    || typeof report.parts !== 'object' || !Array.isArray(report.problems)) {
    return { ok: false, problems: ['跨表报告缺失'], checked: 0, deterministic: false }
  }
  const problems: string[] = []
  if (!report.ok || !report.deterministic || report.problems.length > 0) {
    problems.push('跨表报告未通过')
  }
  for (const p of report.problems) problems.push(`体检:${p}`)
  if (!Number.isFinite(report.checked) || report.checked <= 0) problems.push('体检计数非法')
  if (worldCrossText(report).length === 0) problems.push('文案异常')

  for (const key of CROSS_KEYS) {
    if (!Object.prototype.hasOwnProperty.call(report.parts, key)) {
      problems.push(`分项缺失:${key}`)
    }
  }
  const legend = worldCrossLegend(report)
  if (legend.length !== CROSS_KEYS.length) problems.push('图例异常')
  for (const row of legend) {
    if (Object.prototype.hasOwnProperty.call(report.parts, row.key)
      && row.ok !== report.parts[row.key].ok) {
      problems.push(`图例:${row.key} 状态不符`)
    }
  }

  const sources = report.sources
  if (!Array.isArray(sources) || sources.length !== CROSS_KEYS.length) {
    problems.push('来源表异常')
  } else {
    const seen = new Set<CrossKey>()
    for (const s of sources) {
      if (!s || typeof s !== 'object' || !CROSS_KEYS.includes(s.key as CrossKey)) {
        problems.push('来源:未知项')
        continue
      }
      seen.add(s.key)
      const part = report.parts[s.key]
      if (part && s.checked !== part.checked) problems.push(`来源:${s.key} 计数不符`)
      if (part && s.ok !== part.ok) problems.push(`来源:${s.key} 状态不符`)
    }
    for (const key of CROSS_KEYS) if (!seen.has(key)) problems.push(`来源:缺 ${key}`)
  }

  const base = Number.isFinite(report.checked) && report.checked > 0
    ? Math.floor(report.checked) : 0
  return {
    ok: problems.length === 0,
    problems,
    checked: Math.min(base + legend.length, Number.MAX_SAFE_INTEGER),
    deterministic: !!report.deterministic,
  }
}

/** 两次独立自检逐字相等才算确定；不确定时报告不得判通过。 */
export function worldCrossSelfAudit(): WorldCrossSelfAudit {
  const first = worldCrossSelfAuditData({ report: worldCrossAudit() })
  const second = worldCrossSelfAuditData({ report: worldCrossAudit() })
  const deterministic = first.deterministic
    && JSON.stringify(first) === JSON.stringify(second)
  return { ...first, ok: first.ok && deterministic, deterministic }
}
