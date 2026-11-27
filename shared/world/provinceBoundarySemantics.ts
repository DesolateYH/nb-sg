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
  GREATER_W, GREATER_H, PROVINCE_SIZE, provinceAt as boundsProvinceAt,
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
