/**
 * 九域「边界归属」两套口径的显式化 —— 纯审计层。
 *
 * 为什么单独一层：全域里有三份 provinceAt，它们对**上界**（x=GREATER_W /
 * y=GREATER_H）的判定并不一致：
 *   - worldBounds.provinceAt 把上界算界内，边界点归右/下的域（含上界口径）；
 *   - provinces.provinceAt 与 borderSegments.provinceAt 把上界算界外，返回 null
 *     （half-open 口径，[0, GREATER_W) × [0, GREATER_H)）。
 * 天气 / 时钟 / 边界守门 / 关隘各自接了其中一份，于是同一世界坐标在四条外缘上
 * 会得到不同结论。本模块只把这件事**说清楚并审计**：声明口径、拿真实消费者在
 * 边界探针上实测、产出报表。
 *
 * 红线：只读既有判定，绝不改任何 provinceAt / weatherAtWorld / clockAtPosition /
 * safeProvinceAt 的行为，也不进协议、不进存档、不新增 id union。
 *
 * ⚠ 探针坐标、消费者名称与文案均为 demo 自创的说明性数据（官方无九域）；
 *   口径结论本身完全来自下面对真实函数的调用，不抄结论。
 */
import {
  GREATER_W, GREATER_H, PROVINCE_SIZE, provinceAt as boundsProvinceAt, worldInBounds,
  worldLandmarks, worldWaystations,
} from './worldBounds'
import { provinceAt as dataProvinceAt } from './provinces'
import { provinceAt as segmentProvinceAt } from './borderSegments'
import { weatherAtWorld } from './worldWeather'
import { clockAtPosition } from './worldClock'
import { safeProvinceAt } from './boundaryGuards'

export type BoundarySemantics = 'inclusive' | 'half-open'

export interface BoundaryProbe {
  id: string
  name: string
  x: number
  y: number
}

/**
 * 四条外缘的代表点：东缘取 (GREATER_W, PROVINCE_SIZE/2) = (28800, 4800)，
 * 西缘取 (0, 4800)，北缘取 (14400, 0)，南缘取 (14400, GREATER_H)。
 * 坐标全部由常量现算，不另抄 28800 / 4800 之类的裸数字。
 */
export const BOUNDARY_PROBES: readonly BoundaryProbe[] = Object.freeze([
  Object.freeze({ id: 'east', name: '东缘', x: GREATER_W, y: PROVINCE_SIZE / 2 }),
  Object.freeze({ id: 'north', name: '北缘', x: GREATER_W / 2, y: 0 }),
  Object.freeze({ id: 'west', name: '西缘', x: 0, y: PROVINCE_SIZE / 2 }),
  Object.freeze({ id: 'south', name: '南缘', x: GREATER_W / 2, y: GREATER_H }),
])

/** 拿不到域（null / undefined / 抛错）一律按「不归属」处理，不把异常带进审计 */
function probeLookup(
  lookup: (x: number, y: number) => unknown,
  x: number, y: number,
): unknown {
  try {
    return lookup(x, y) ?? null
  } catch {
    return null
  }
}

/**
 * 按**东缘上界**实测来区分口径：能归到某域就是 inclusive（含上界），
 * 归不到就是 half-open（上界不属于任何域）。不读实现源码，只看可观测行为；
 * 三份 provinceAt 的真实差异全部落在这一个探针上。
 */
export function semanticsOfLookup(
  lookup: (x: number, y: number) => unknown,
): BoundarySemantics {
  const east = BOUNDARY_PROBES[0]
  return probeLookup(lookup, east.x, east.y) === null ? 'half-open' : 'inclusive'
}

/**
 * 逐项声明三份 provinceAt 的口径。声明值不是手写结论：每一项都现场调用
 * semanticsOfLookup 从行为判定，改了任何一份 provinceAt 的上界口径，这里跟着变。
 * 返回全新数组与对象，调用方改动不污染下一次调用。
 */
export function boundaryLookupSemantics(): Array<{
  lookup: string
  semantics: BoundarySemantics
}> {
  return [
    { lookup: 'worldBounds.provinceAt', semantics: semanticsOfLookup(boundsProvinceAt) },
    { lookup: 'provinces.provinceAt', semantics: semanticsOfLookup(dataProvinceAt) },
    { lookup: 'borderSegments.provinceAt', semantics: semanticsOfLookup(segmentProvinceAt) },
  ]
}

// ---- R2：四条边界的口径差异与极值守门 ----

export interface BoundaryProbeRow {
  probe: string
  coordinate: string
  worldBounds: boolean
  provinces: boolean
  segments: boolean
  agreement: 'agree' | 'diverge'
}

/** 只关心「归不归得到域」：三份 provinceAt 的返回值形状不同（id / 对象 / 元数据），
 *  但上界口径的差异恰好全部体现在 null 与非 null 上，不强行跨模块比 id。 */
function hit(hitValue: unknown): boolean {
  return hitValue !== null && hitValue !== undefined
}

/**
 * 四条外缘逐点实测三份判定的归属与否。agreement 表示三份结论是否一致：
 * 东/南是上界（两派分歧），北/西是下界（三份都归属）。
 * 坐标文本由探针现算，每次返回全新行。
 */
export function boundaryProbeTable(): BoundaryProbeRow[] {
  return BOUNDARY_PROBES.map((p) => {
    const worldBounds = hit(boundsProvinceAt(p.x, p.y))
    const provinces = hit(dataProvinceAt(p.x, p.y))
    const segments = hit(segmentProvinceAt(p.x, p.y))
    return {
      probe: p.id,
      coordinate: `(${p.x},${p.y})`,
      worldBounds,
      provinces,
      segments,
      agreement: worldBounds === provinces && provinces === segments ? 'agree' : 'diverge',
    }
  })
}

/** 按探针 id 查分歧结论。未知 id（含原型链键）返回 null，不给「看起来干净」的 agree */
export function boundaryAgreement(probeId: string): 'agree' | 'diverge' | null {
  if (typeof probeId !== 'string') return null
  const probe = BOUNDARY_PROBES.find((p) => p.id === probeId)
  return probe ? boundaryProbeTable()[BOUNDARY_PROBES.indexOf(probe)].agreement : null
}

export interface ExtremeProbe {
  name: string
  x: number
  y: number
  inBounds: boolean
  bounds: boolean
  data: boolean
  segments: boolean
}

/**
 * 六组极值样本：紧贴上界内侧三份都归属；上界角点只有 inclusive 归属；
 * 界外与非有限坐标三份全拒。inBounds 来自 worldInBounds，可用它复核
 * 「边界本身算界内」这一条 inclusive 口径。
 */
export function boundaryExtremes(): ExtremeProbe[] {
  const samples: ReadonlyArray<readonly [string, number, number]> = [
    ['justInsideEast', GREATER_W - 1, PROVINCE_SIZE / 2],
    ['justInsideSouth', GREATER_W / 2, GREATER_H - 1],
    ['corner', GREATER_W, GREATER_H],
    ['outside', GREATER_W + 1, GREATER_H / 2],
    ['nan', NaN, 0],
    ['infinity', Infinity, 0],
  ]
  return samples.map(([name, x, y]) => ({
    name, x, y,
    inBounds: worldInBounds(x, y),
    bounds: hit(boundsProvinceAt(x, y)),
    data: hit(dataProvinceAt(x, y)),
    segments: hit(segmentProvinceAt(x, y)),
  }))
}

// ---- R3：与真实消费者 / 既有锚点集成 ----

export interface ConsumerSemanticsRow {
  consumer: string
  name: string
  declared: BoundarySemantics
  observed: BoundarySemantics | null
  matches: boolean
}

/**
 * 消费者 → 它实际调用的 provinceAt 所属口径。declared 来自各模块的 import 来源
 * （天气/守门接 worldBounds，时钟接 provinces，关隘接 borderSegments），observed
 * 则由下面对真实函数的调用现场测得 —— 有人换了实现来源，matches 立刻变 false。
 */
const CONSUMER_DECLARATIONS: ReadonlyArray<Readonly<{
  consumer: string; name: string; declared: BoundarySemantics
}>> = Object.freeze([
  Object.freeze({ consumer: 'weather', name: '天气', declared: 'inclusive' as const }),
  Object.freeze({ consumer: 'clock', name: '时钟', declared: 'half-open' as const }),
  Object.freeze({ consumer: 'boundary-guard', name: '边界守门', declared: 'inclusive' as const }),
  Object.freeze({ consumer: 'border-gate', name: '关隘', declared: 'half-open' as const }),
])

/** 审计用的固定合法 tick；边界归属与 tick 无关，取 0 让各消费者都走正常分支 */
const AUDIT_TICK = 0

/** 在东缘 (GREATER_W, PROVINCE_SIZE/2) 现场调用真实消费者，反推它用的口径 */
export function consumerObservedAt(consumer: string): BoundarySemantics | null {
  if (typeof consumer !== 'string') return null
  const probe = BOUNDARY_PROBES[0]
  const belongs = (): boolean => {
    switch (consumer) {
      case 'weather': return weatherAtWorld(probe.x, probe.y, AUDIT_TICK) !== null
      case 'clock': return clockAtPosition(probe.x, probe.y, AUDIT_TICK).positionValid
      case 'boundary-guard': return safeProvinceAt(probe.x, probe.y) !== null
      case 'border-gate': return hit(segmentProvinceAt(probe.x, probe.y))
      default: return false
    }
  }
  // 未知消费者一律 null：不能让它借 default 的 false 伪装成 half-open
  if (!CONSUMER_DECLARATIONS.some((d) => d.consumer === consumer)) return null
  return belongs() ? 'inclusive' : 'half-open'
}

/** 逐个消费者的声明/实测对照；返回全新行，调用方改动不污染下次调用 */
export function boundaryConsumerSemantics(): ConsumerSemanticsRow[] {
  return CONSUMER_DECLARATIONS.map((d) => {
    const observed = consumerObservedAt(d.consumer)
    return {
      consumer: d.consumer,
      name: d.name,
      declared: d.declared,
      observed,
      matches: observed === d.declared,
    }
  })
}

export interface AnchorAgreement {
  anchors: number
  disagree: string[]
  onUpperEdge: string[]
}

/**
 * 既有地标 / 驿站是真实数据：它们都来自旧图（local < PROVINCE_SIZE），本不该
 * 落在争议上界。逐点核对两份 provinceAt 的归属结论，顺手点名任何踩上界的锚点。
 */
export function boundaryAnchorAgreement(): AnchorAgreement {
  const disagree: string[] = []
  const onUpperEdge: string[] = []
  let anchors = 0
  const anchorsOf = [
    ...worldLandmarks().map((a) => ({ id: `landmark:${a.id}`, x: a.x, y: a.y })),
    ...worldWaystations().map((a) => ({ id: `waystation:${a.id}`, x: a.x, y: a.y })),
  ]
  for (const a of anchorsOf) {
    anchors++
    if (a.x === GREATER_W || a.y === GREATER_H) onUpperEdge.push(a.id)
    if (hit(boundsProvinceAt(a.x, a.y)) !== hit(dataProvinceAt(a.x, a.y))) {
      disagree.push(a.id)
    }
  }
  return { anchors, disagree, onUpperEdge }
}

// ---- R4：派生数据 / 呈现 / 文案 ----

export interface BoundaryLegendRow {
  probe: string
  name: string
  coordinate: string
  upperEdge: boolean
  inclusiveHit: boolean
  halfOpenHit: boolean
  agreement: 'agree' | 'diverge'
  note: string
}

/**
 * 边界图例：坐标、上界与否、两派归属、说明全部从探针实测派生。
 * 上界标记由坐标现算，不写死「东/南」；note 取实测的 agreement，不照抄结论。
 */
export function boundaryLegendRows(): BoundaryLegendRow[] {
  const table = boundaryProbeTable()
  return table.map((row, i) => {
    const probe = BOUNDARY_PROBES[i]
    const upperEdge = probe.x === GREATER_W || probe.y === GREATER_H
    const allMiss = !row.worldBounds && !row.provinces && !row.segments
    const note = row.agreement === 'diverge'
      ? '边界归属分歧：含上界口径归域，half-open 口径归界外'
      : allMiss
        ? '边界归属一致：三份判定都归界外'
        : '边界归属一致：三份判定都归域'
    return {
      probe: row.probe,
      name: probe.name,
      coordinate: row.coordinate,
      upperEdge,
      inclusiveHit: row.worldBounds,
      halfOpenHit: row.provinces,
      agreement: row.agreement,
      note,
    }
  })
}

export interface BoundaryConsumerRow {
  consumer: string
  name: string
  semantics: BoundarySemantics | null
  line: string
}

/** 消费者文案行：口径取声明，一致性取实测，两部分各自现算 */
export function boundaryConsumerRows(): BoundaryConsumerRow[] {
  return boundaryConsumerSemantics().map((r) => ({
    consumer: r.consumer,
    name: r.name,
    semantics: r.observed,
    line: `${r.name}（${r.consumer}）用` +
      `${r.declared === 'inclusive' ? '含上界' : ' half-open '}口径；` +
      `实测${r.matches ? '与声明一致' : '与声明不一致'}`,
  }))
}

/**
 * 一行语义总览：两套口径的区间 + 分歧上界 + 两派消费者名单，全部现算。
 * 不进协议、不进存档，只给图志 / 设置页之类做说明性文案。
 */
export function boundarySemanticsText(): string {
  const diverge = boundaryLegendRows().filter((r) => r.agreement === 'diverge')
  const rows = boundaryConsumerRows()
  const inclusiveNames = rows.filter((r) => r.semantics === 'inclusive').map((r) => r.name)
  const halfOpenNames = rows.filter((r) => r.semantics === 'half-open').map((r) => r.name)
  const edges = diverge.map((r) => `${r.name}${r.coordinate}`).join('、')
  return `九域边界口径：含上界 [0,${GREATER_W}]、half-open [0,${GREATER_W})；` +
    `分歧上界 ${edges}；含上界用于 ${inclusiveNames.join('、')}，` +
    `half-open 用于 ${halfOpenNames.join('、')}。`
}

// ---- R5：不变量审计 / falsifier 加固 ----

export interface ConsumerDeclarationInput {
  consumer: string
  name: string
  declared: BoundarySemantics
}

export interface BoundaryAuditRow { name: string; ok: boolean; detail: string }
export interface ProvinceBoundaryAudit {
  ok: boolean
  rows: BoundaryAuditRow[]
  failures: string[]
}

/** 默认声明的只读别名：供注入审计自检构造「改坏一份声明」的副本 */
export const BOUNDARY_CONSUMER_DECLARATIONS: readonly ConsumerDeclarationInput[] =
  CONSUMER_DECLARATIONS

/** 所有报表拼成的确定性快照；JSON 序列化让 NaN / Infinity 也有稳定表示 */
export function boundarySemanticsSnapshot(): string {
  return JSON.stringify({
    probes: BOUNDARY_PROBES,
    lookups: boundaryLookupSemantics(),
    probeTable: boundaryProbeTable(),
    consumers: boundaryConsumerSemantics(),
    legend: boundaryLegendRows(),
    consumerRows: boundaryConsumerRows(),
    extremes: boundaryExtremes(),
    anchors: boundaryAnchorAgreement(),
    text: boundarySemanticsText(),
  })
}

/**
 * 边界口径不变量审计：探针形状/坐标、三份 provinceAt 的口径、上界分歧/下界一致、
 * 消费者声明的形状与真实行为、极值守门、既有锚点、报表确定性。
 *
 * declarations 可注入用于自检：把某一方声明改反，审计必须点名它。纯函数，
 * 只读既有判定，不改任何状态，也不进协议 / 存档。
 */
export function provinceBoundaryAudit(
  declarations: readonly ConsumerDeclarationInput[] = BOUNDARY_CONSUMER_DECLARATIONS,
): ProvinceBoundaryAudit {
  const rows: BoundaryAuditRow[] = []
  const add = (name: string, ok: boolean, detail: string) => rows.push({ name, ok, detail })

  const ids = BOUNDARY_PROBES.map((p) => p.id)
  add('probe-shape', BOUNDARY_PROBES.length === 4 && new Set(ids).size === 4,
    `probes=${BOUNDARY_PROBES.length} unique=${new Set(ids).size}`)

  const expected: ReadonlyArray<readonly [number, number]> = [
    [GREATER_W, PROVINCE_SIZE / 2],
    [GREATER_W / 2, 0],
    [0, PROVINCE_SIZE / 2],
    [GREATER_W / 2, GREATER_H],
  ]
  const coordsOk = BOUNDARY_PROBES.length === expected.length
    && BOUNDARY_PROBES.every((p, i) => p.x === expected[i][0] && p.y === expected[i][1])
  add('probe-coordinates', coordsOk,
    coordsOk ? 'derived from world constants' : 'probe coordinate drift')

  const lookups = boundaryLookupSemantics()
  const expectedLookups = [
    { lookup: 'worldBounds.provinceAt', semantics: 'inclusive' },
    { lookup: 'provinces.provinceAt', semantics: 'half-open' },
    { lookup: 'borderSegments.provinceAt', semantics: 'half-open' },
  ]
  const lookupsOk = JSON.stringify(lookups) === JSON.stringify(expectedLookups)
  add('lookup-semantics', lookupsOk,
    lookupsOk ? 'inclusive / half-open / half-open' : JSON.stringify(lookups))

  const legend = boundaryLegendRows()
  const upper = legend.filter((r) => r.upperEdge)
  const lower = legend.filter((r) => !r.upperEdge)
  const upperOk = upper.length === 2 && upper.every((r) => r.agreement === 'diverge')
  const lowerOk = lower.length === 2 && lower.every((r) => r.agreement === 'agree')
  add('upper-edges-diverge', upperOk, `upper=${upper.map((r) => r.probe).join(',')}`)
  add('lower-edges-agree', lowerOk, `lower=${lower.map((r) => r.probe).join(',')}`)

  const shapeBad = !Array.isArray(declarations) || declarations.some((d) =>
    !d || typeof d !== 'object'
    || typeof d.consumer !== 'string' || d.consumer.length === 0
    || !CONSUMER_DECLARATIONS.some((c) => c.consumer === d.consumer)
    || typeof d.name !== 'string' || d.name.length === 0
    || (d.declared !== 'inclusive' && d.declared !== 'half-open'))
  add('declaration-shape', !shapeBad, shapeBad ? 'invalid declaration entry' : 'all shaped')

  const behaviorBad = shapeBad ? declarations
    : declarations.filter((d) => consumerObservedAt(d.consumer) !== d.declared)
  add('declaration-behavior', !shapeBad && behaviorBad.length === 0,
    behaviorBad.length ? behaviorBad.map((d) => d?.consumer ?? '?').join(',') : 'all match')

  const ex = boundaryExtremes()
  const byName = new Map(ex.map((e) => [e.name, e]))
  const insideOk = ex.filter((e) => e.name.startsWith('justInside'))
    .every((e) => e.inBounds && e.bounds && e.data && e.segments)
  const corner = byName.get('corner')
  const cornerOk = !!corner && corner.inBounds && corner.bounds && !corner.data && !corner.segments
  const outOk = ['outside', 'nan', 'infinity'].every((name) => {
    const e = byName.get(name)
    return !!e && !e.inBounds && !e.bounds && !e.data && !e.segments
  })
  add('extremes', insideOk && cornerOk && outOk,
    `inside=${insideOk} corner=${cornerOk} out=${outOk}`)

  const anchors = boundaryAnchorAgreement()
  add('anchors', anchors.anchors > 0 && anchors.disagree.length === 0
    && anchors.onUpperEdge.length === 0,
  `anchors=${anchors.anchors} disagree=${anchors.disagree.length} edge=${anchors.onUpperEdge.length}`)

  const snap = boundarySemanticsSnapshot()
  add('deterministic', snap === boundarySemanticsSnapshot(),
    snap === boundarySemanticsSnapshot() ? 'stable' : 'unstable snapshot')

  const failures = rows.filter((r) => !r.ok).map((r) => `${r.name}: ${r.detail}`)
  return { ok: failures.length === 0, rows, failures }
}
