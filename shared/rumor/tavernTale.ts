/**
 * 酒馆说书 —— 说书人按 tick 换段子，纯数据。
 *
 * ⚠ 段子与轮换周期 demo 自创。不进协议存档，两端现算同值。
 */
export interface Tale {
  text: string
  mood: number
}

export const TALES: readonly Tale[] = [
  { text: '话说当年有位侠客，一剑挡了十人。', mood: 1 },
  { text: '谷口那棵老树，据说埋着一坛酒。', mood: 0 },
  { text: '乱石岗夜里有铁锤声，没人敢去看。', mood: -1 },
] as const

const TALE_TICKS = 3000
const safe = (t: number): number =>
  Number.isFinite(t) && t >= 0 && Number.isInteger(t) ? t : 0

/** 此刻的段子 */
export function taleOf(tick: number): Tale {
  return TALES[Math.floor(safe(tick) / TALE_TICKS) % TALES.length]
}

/** 段子数 */
export function taleCount(): number {
  return TALES.length
}

/** 段子下标列表 */
export function tale_ids(): number[] {
  return TALES.map((_, i) => i)
}

/** 此刻段子的情绪 */
export function taleMood(tick: number): number {
  return taleOf(tick).mood
}

/** 一行可读 */
export function taleLine(tick: number): string {
  return `说书：${taleOf(tick).text}`
}
