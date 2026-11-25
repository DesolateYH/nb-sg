/**
 * 全域守门 —— 把各世界模块散落的坐标校验收口成一组纯函数入口。
 *
 * 为什么单独一层：worldBounds / mountainRanges / worldWeather 各自都有
 * 「有限 + 界内 + 已知 id」的入口守门，但调用方仍需记住每个模块用哪一种口径。
 * 本层统一成「坏输入返回 null / 安全回退」的几类入口，绝不让 NaN / Infinity /
 * 原型链 id 静默流进渲染与寻路。只做校验与转发，不抄坐标表，不进协议、不进存档。
 */
import {
  PROVINCE_SIZE, GREATER_W, GREATER_H, worldInBounds, edgeDistance,
  worldAt, provinceAt, type WorldPoint,
} from './worldBounds'
import { altitudeAt } from './mountainRanges'
import { weatherAtWorld } from './worldWeather'
import type { WeatherId } from '../weather'

export interface GuardedWorldWeather {
  province: string
  id: WeatherId
  strength: number
}

function finite(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v)
}

function hasOwn(o: object, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(o, key)
}

/** 外部对象可能带抛错 getter；读不到就当这列不存在，不把异常带进守门层 */
function readProp(value: object, key: string): unknown {
  try { return (value as Record<string, unknown>)[key] } catch { return undefined }
}

/** 世界点只认自有有限坐标；原型链坐标、类型混淆、NaN 一律拒绝 */
export function worldPointOf(value: unknown): WorldPoint | null {
  if (!value || typeof value !== 'object') return null
  if (!hasOwn(value, 'x') || !hasOwn(value, 'y')) return null
  const x = readProp(value, 'x')
  const y = readProp(value, 'y')
  if (!finite(x) || !finite(y)) return null
  return { x, y }
}

/** 两个裸数构成的世界点；非有限或界外返回 null，返回的是副本 */
export function safeWorldPoint(x: number, y: number): WorldPoint | null {
  if (!finite(x) || !finite(y) || !worldInBounds(x, y)) return null
  return { x, y }
}

/** 两个裸数构成的域内局部点；非有限或越界返回 null */
export function safeLocalPoint(lx: number, ly: number): { lx: number; ly: number } | null {
  if (!localOk(lx, ly)) return null
  return { lx, ly }
}

function localOk(lx: number, ly: number): boolean {
  return finite(lx) && finite(ly)
    && lx >= 0 && lx <= PROVINCE_SIZE && ly >= 0 && ly <= PROVINCE_SIZE
}

/** 域内局部坐标 → 世界坐标；坏域或坏局部坐标返回 null */
export function safeWorldAt(id: string, lx: number, ly: number): WorldPoint | null {
  if (typeof id !== 'string' || !id || !localOk(lx, ly)) return null
  return worldAt(id, lx, ly)
}

/** 世界坐标反查域；非有限 / 界外返回 null */
export function safeProvinceAt(x: number, y: number): string | null {
  if (!finite(x) || !finite(y) || !worldInBounds(x, y)) return null
  return provinceAt(x, y)
}

/** 域内局部坐标的海拔；坏输入返回 null，不把 NaN 海拔送进渲染 */
export function safeAltitudeAt(id: string, lx: number, ly: number): number | null {
  if (typeof id !== 'string' || !id || !localOk(lx, ly)) return null
  return altitudeAt(id, lx, ly)
}

/** 世界坐标的天气；坏坐标 / 坏 tick 返回 null */
export function safeWorldWeatherAt(x: number, y: number, tick: number): GuardedWorldWeather | null {
  if (!finite(x) || !finite(y) || !finite(tick) || !worldInBounds(x, y)) return null
  return weatherAtWorld(x, y, tick)
}

/** 局部坐标夹到域内；非有限输入不查 */
export function clampLocal(lx: number, ly: number): { lx: number; ly: number } | null {
  if (!finite(lx) || !finite(ly)) return null
  return {
    lx: Math.min(PROVINCE_SIZE, Math.max(0, lx)),
    ly: Math.min(PROVINCE_SIZE, Math.max(0, ly)),
  }
}

export type WorldEdgeCategory = 'inside' | 'edge' | 'outside' | 'invalid'

/** 世界坐标相对大世界外缘的四态分类；非有限先于界外判定 */
export function edgeCategory(x: number, y: number): WorldEdgeCategory {
  if (!finite(x) || !finite(y)) return 'invalid'
  if (!worldInBounds(x, y)) return 'outside'
  return edgeDistance(x, y) === 0 ? 'edge' : 'inside'
}

/** 世界矩形尺寸供审计/文案复用，不另抄常量 */
export const WORLD_EXTENT: Readonly<{ width: number; height: number }> = Object.freeze({
  width: GREATER_W, height: GREATER_H,
})
