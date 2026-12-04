/**
 * 徽记色块（纯数据，帮会名片上徽记的底色）。
 *
 * 由 emblemOf 给出的形状与底色，再映射到一个十六进制色，供客户端画徽记底。
 * 同一帮会名永远得到同一色块，不进协议、不进存档。
 * ⚠ 十六进制色值是 demo 自创，与底色表 EMBLEM_COLORS 按下标一一对应。
 */
import { EMBLEM_COLORS, emblemOf } from './guildEmblem'

/** 与 EMBLEM_COLORS 同序的底色值。⚠ demo 自创 */
export const EMBLEM_HEX: readonly string[] = [
  '#b23a2e', // 朱
  '#3d4f6b', // 黛
  '#c9a13b', // 金
  '#3f8f5b', // 翠
  '#2b2b2b', // 墨
  '#a8adb3', // 银
]

export interface EmblemSwatch {
  shape: string
  color: string
  hex: string
}

export function emblemSwatch(guildName: string): EmblemSwatch | null {
  const e = emblemOf(guildName)
  if (e === null) return null
  return { shape: e.shape, color: EMBLEM_COLORS[e.colorIndex], hex: EMBLEM_HEX[e.colorIndex] }
}
