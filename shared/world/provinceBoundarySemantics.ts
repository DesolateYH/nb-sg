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
} from './worldBounds'
import { provinceAt as dataProvinceAt } from './provinces'
import { provinceAt as segmentProvinceAt } from './borderSegments'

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
