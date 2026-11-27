/**
 * 关隘图 ↔ 旅行图一致性报告 —— 把两套九域关隘数据归一到同一组无向边键上，
 * 逐边报告价费与开放口径的分歧；**只报告，不强行对齐数值**。
 *
 * 为什么要做：gateNetwork 与 worldTravel 各自维护一张 3×3 九域的相邻边表
 * （各 12 条），但费用字段一个叫 toll、一个叫 fee，开放一个用固定开启时刻
 * openAt、一个用周期轮换的 gateOpenAt。两边都是 demo 自创、本就不要求相等，
 * 因此把差异显式列出来给策划/审计看，而不是偷偷改一边的数字去「修平」。
 *
 * 全部纯数据派生：键取两端 id 的字典序，名字/费用/开放全部现取两张真表，
 * 不进协议、不进存档、不新增任何 id union。
 */
import { GATES, gateOf, gateNodeName, isGateNode, type Gate } from './gateNetwork'
import { travelGraph, gateOpenAt, type TravelEdge } from './worldTravel'

/** 无向边键：两端字典序排序后用 | 连接；端点必须是合法九域 id 且互不相同。 */
export function edgeKey(a: unknown, b: unknown): string | null {
  if (!isGateNode(a) || !isGateNode(b) || a === b) return null
  return a < b ? `${a}|${b}` : `${b}|${a}`
}

export interface CoherencePair {
  /** 归一后的无向键 a|b（a < b） */
  key: string
  a: string
  b: string
  /** gateNetwork 的关隘 id；只在关隘图出现时为 null */
  gateId: string | null
  /** worldTravel 的无向关隘 id；只在旅行图出现时为 null */
  travelId: string | null
  /** gateNetwork 的展示名；无对应关隘为空串 */
  gateName: string
  /** 两张图的价费；缺边或非有限为 null */
  toll: number | null
  fee: number | null
  /** fee - toll；仅两边都有有效价费时才有值 */
  priceDelta: number | null
  /** gateNetwork 的开启时刻（刻）与 worldTravel 的相位偏移 */
  gateOpenAt: number | null
  travelOffset: number | null
  /** 参考 tick 上两张图各自判定的开放状态；缺边为 null */
  gateOpen: boolean | null
  travelOpen: boolean | null
  /** 同一参考 tick 上开放判定是否不同；缺边为 null */
  openDiff: boolean | null
  /** 该边是否两张图都有 */
  both: boolean
}

export interface GateCoherenceReport {
  /** 用于开放判定的参考 tick（已收窄为有限值） */
  tick: number
  /** 所有边，按 key 字典序排列，确定可复现 */
  pairs: CoherencePair[]
  matched: number
  gateOnly: number
  travelOnly: number
  /** 价费不同的边数（只数两张图都有的边） */
  priceDivergences: number
  /** 开放判定不同的边数（只数两张图都有的边） */
  openDivergences: number
}

/**
 * 核心报告：从两张真表现算 12 条边的归一对照。
 * gateNetwork.openAt 是以「刻」为单位的固定开启时刻，worldTravel 是周期轮换，
 * 这里统一回答「参考 tick 上这道关是否开放」这一可比对的问题；单位不同本身就
 * 是分歧的一部分，报告如实列出而不换算。
 */
export function gateCoherence(
  tick = 0,
  gates: readonly Gate[] = GATES,
  edges: readonly TravelEdge[] = travelGraph(),
): GateCoherenceReport {
  const t = Number.isFinite(tick) ? tick : 0
  // 两张表也允许外部传入（体检/测试）。null、标量等坏形状按空表处理，
  // 避免把「做一份报告」变成一次 TypeError。
  const gateList = Array.isArray(gates) ? gates : []
  const edgeList = Array.isArray(edges) ? edges : []
  const byKey = new Map<string, CoherencePair>()

  const ensure = (key: string): CoherencePair => {
    let row = byKey.get(key)
    if (!row) {
      const [a, b] = key.split('|')
      row = {
        key, a, b,
        gateId: null, travelId: null, gateName: '',
        toll: null, fee: null, priceDelta: null,
        gateOpenAt: null, travelOffset: null,
        gateOpen: null, travelOpen: null, openDiff: null,
        both: false,
      }
      byKey.set(key, row)
    }
    return row
  }

  for (const g of gateList) {
    if (!g || typeof g !== 'object') continue
    const key = edgeKey(g.from, g.to)
    if (!key) continue
    const row = ensure(key)
    row.gateId = g.id
    row.gateName = gateOf(g.id)?.name ?? ''
    row.toll = typeof g.toll === 'number' && Number.isFinite(g.toll) ? g.toll : null
    row.gateOpenAt = typeof g.openAt === 'number' && Number.isFinite(g.openAt) ? g.openAt : null
    row.gateOpen = row.gateOpenAt === null ? null : t >= row.gateOpenAt
  }

  for (const e of edgeList) {
    if (!e || typeof e !== 'object') continue
    const key = edgeKey(e.a, e.b)
    if (!key) continue
    const row = ensure(key)
    row.travelId = e.id
    row.fee = typeof e.fee === 'number' && Number.isFinite(e.fee) ? e.fee : null
    row.travelOffset = typeof e.offset === 'number' && Number.isFinite(e.offset) ? e.offset : null
    row.travelOpen = gateOpenAt(e, t)
  }

  let matched = 0
  let gateOnly = 0
  let travelOnly = 0
  let priceDivergences = 0
  let openDivergences = 0
  const pairs = [...byKey.values()].sort((x, y) => x.key < y.key ? -1 : x.key > y.key ? 1 : 0)
  for (const row of pairs) {
    row.both = row.gateId !== null && row.travelId !== null
    if (row.both) matched++
    else if (row.gateId !== null) gateOnly++
    else travelOnly++
    if (row.toll !== null && row.fee !== null) {
      row.priceDelta = row.fee - row.toll
      if (row.priceDelta !== 0) priceDivergences++
    }
    if (row.gateOpen !== null && row.travelOpen !== null) {
      row.openDiff = row.gateOpen !== row.travelOpen
      if (row.openDiff) openDivergences++
    }
  }

  return {
    tick: t,
    pairs,
    matched, gateOnly, travelOnly,
    priceDivergences, openDivergences,
  }
}

/**
 * 指定两域的一行对照，走的是同一份归一报告：交换两端同义，坏端点 / 不相邻的
 * 两域（两张真表都没有这条边）返回 null。tick 原样透传给 gateCoherence。
 */
export function coherenceOf(a: unknown, b: unknown, tick = 0): CoherencePair | null {
  const key = edgeKey(a, b)
  if (!key) return null
  return gateCoherence(tick).pairs.find((p) => p.key === key) ?? null
}

// ---------- 派生 / 呈现 ----------

export interface CoherenceRow {
  key: string
  /** 两端展示名，取自 gateNetwork 的真名表 */
  title: string
  priceText: string
  openText: string
  tone: 'same' | 'price' | 'open' | 'both'
  divergent: boolean
}

/** 逐边可读行。坏报告 / 坏行整条跳过；名字与数值都只从报告现取，不补造。 */
export function gateCoherenceRows(
  report: GateCoherenceReport | null | undefined,
): CoherenceRow[] {
  if (!report || !Array.isArray(report.pairs)) return []
  const rows: CoherenceRow[] = []
  for (const p of report.pairs) {
    if (!p || typeof p !== 'object') continue
    const priceDiv = p.priceDelta !== null && p.priceDelta !== 0
    const openDiv = p.openDiff === true
    let priceText: string
    if (p.toll !== null && p.fee !== null) {
      priceText = priceDiv
        ? `关隘 ${p.toll} / 旅行 ${p.fee} 五铢 · 差 ${p.priceDelta! > 0 ? '+' : ''}${p.priceDelta}`
        : `价费一致 ${p.toll} 五铢`
    } else if (p.toll !== null) priceText = `仅关隘图有价 ${p.toll} 五铢`
    else if (p.fee !== null) priceText = `仅旅行图有价 ${p.fee} 五铢`
    else priceText = '价费缺失'

    let openText: string
    const gateWord = p.gateOpen ? '开' : '关'
    const travelWord = p.travelOpen ? '开' : '关'
    if (p.gateOpen !== null && p.travelOpen !== null) {
      openText = `关隘${gateWord} · 旅行${travelWord}${openDiv ? '（分歧）' : ''}`
    } else if (p.gateOpen !== null) openText = `仅关隘图判定${gateWord}`
    else if (p.travelOpen !== null) openText = `仅旅行图判定${travelWord}`
    else openText = '开放判定缺失'

    rows.push({
      key: p.key,
      title: `${gateNodeName(p.a) || p.a} ↔ ${gateNodeName(p.b) || p.b}`,
      priceText,
      openText,
      tone: priceDiv && openDiv ? 'both' : priceDiv ? 'price' : openDiv ? 'open' : 'same',
      divergent: priceDiv || openDiv,
    })
  }
  return rows
}

/** 一句话摘要：同源边数、价费分歧数、开放分歧数；坏报告有明确说法。 */
export function gateCoherenceText(report: GateCoherenceReport | null | undefined): string {
  if (!report || !Array.isArray(report.pairs)) return '关隘一致性：无报告'
  return `关隘一致性：同源 ${report.matched} 对 · 价费分歧 ${report.priceDivergences} 对 · 开放分歧 ${report.openDivergences} 对`
}

// ---------- 不变量审计 ----------

export interface GateCoherenceAudit {
  ok: boolean
  tick: number
  pairs: number
  matched: number
  gateOnly: number
  travelOnly: number
  priceDivergences: number
  openDivergences: number
  /** 呈现层判为分歧的行数，必须与报告的分歧边数一致 */
  divergentRows: number
  deterministic: boolean
  readOnly: boolean
  problems: string[]
}

function snapshot(value: unknown): string {
  try { return JSON.stringify(value) } catch { return '<unserializable>' }
}

/**
 * 体检报告自身：单边、不可比的价费/开放、文案与报告脱节、不确定、改表都会点名。
 * 只读取两张表，前后快照一致才算 readOnly；坏 tick / 坏表收窄口径与 gateCoherence 一致。
 */
export function auditGateCoherence(
  tick = 0,
  gates: readonly Gate[] = GATES,
  edges: readonly TravelEdge[] = travelGraph(),
): GateCoherenceAudit {
  const t = Number.isFinite(tick) ? tick : 0
  const gateList = Array.isArray(gates) ? gates : []
  const edgeList = Array.isArray(edges) ? edges : []
  const beforeG = snapshot(gateList)
  const beforeE = snapshot(edgeList)
  const report = gateCoherence(t, gateList, edgeList)
  const again = gateCoherence(t, gateList, edgeList)
  const deterministic = snapshot(again) === snapshot(report)
    && gateCoherenceText(report) === gateCoherenceText(again)
  const readOnly = snapshot(gateList) === beforeG && snapshot(edgeList) === beforeE

  const problems: string[] = []
  if (report.pairs.length === 0) problems.push('空报告')
  for (const p of report.pairs) {
    if (!p.both) problems.push(`单边 ${p.key}：仅${p.gateId !== null ? '关隘图' : '旅行图'}`)
    if (p.both && p.priceDelta === null) problems.push(`价费不可比 ${p.key}`)
    if (p.both && p.openDiff === null) problems.push(`开放不可比 ${p.key}`)
  }
  const rows = gateCoherenceRows(report)
  if (rows.length !== report.pairs.length) problems.push('行数不符')
  const divergent = report.pairs.filter(
    (p) => (p.priceDelta !== null && p.priceDelta !== 0) || p.openDiff === true,
  ).length
  if (rows.filter((r) => r.divergent).length !== divergent) problems.push('分歧行计数不符')
  if (!deterministic) problems.push('报告不确定')
  if (!readOnly) problems.push('真表被改动')

  return {
    ok: problems.length === 0, tick: t,
    pairs: report.pairs.length,
    matched: report.matched, gateOnly: report.gateOnly, travelOnly: report.travelOnly,
    priceDivergences: report.priceDivergences, openDivergences: report.openDivergences,
    divergentRows: divergent, deterministic, readOnly, problems,
  }
}
