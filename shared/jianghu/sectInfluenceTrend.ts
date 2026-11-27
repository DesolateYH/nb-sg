/**
 * 门派势力消长 —— 势力随时间起落，纯数据。
 *
 * ⚠ 振幅与周期 demo 自创。不进协议存档。
 */
import { SECTS } from '../npc/npcSect'

export interface Trend {
  base: number
  amplitude: number
}

export const TREND: Record<string, Trend> = {
  '行商': { base: 40, amplitude: 6 },
  '铸剑一脉': { base: 55, amplitude: 4 },
  '守陵人之后': { base: 30, amplitude: 8 },
}

const SECT_IDS = new Set<string>(SECTS.map((s) => s.id))
const PERIOD = 4000
const isSect = (v: unknown): v is string => typeof v === 'string' && SECT_IDS.has(v)
const clean = (t: number): number =>
  Number.isFinite(t) && t >= 0 && Number.isInteger(t) ? t : 0
const wave = (t: number): number => Math.floor(clean(t) / PERIOD) % 2

/** 当前势力值 */
export function influenceAt(sect: unknown, tick: number): number {
  if (!isSect(sect) || !TREND[sect]) return 0
  const t = TREND[sect]
  return t.base + (wave(tick) === 0 ? 0 : t.amplitude)
}

/** 消长周期 */
export function trendPeriod(): number {
  return PERIOD
}

/** 是否处于上升期 */
export function isRising(sect: unknown, tick: number): boolean {
  return isSect(sect) && wave(tick) === 1
}

/** 一行可读，未知给空串 */
export function trendLine(sect: unknown, tick: number): string {
  if (!isSect(sect)) return ''
  return `${sect}：势力 ${influenceAt(sect, tick)}`
}

/** 全部门派 id */
export function trendIds(): string[] {
  return SECTS.map((s) => s.id)
}
