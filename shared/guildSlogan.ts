/**
 * 帮会口号（纯派生，帮会名片与招募栏的一句话）。
 *
 * 复用 emblemOf 的形状与底色下标，合成一个口号下标，所以同一帮会名永远得到同一句口号。
 * 非字符串或空名给空串。不进协议、不进存档。
 * ⚠ 口号表全部是 demo 自创。
 */
import { EMBLEM_COLORS, emblemOf } from './guildEmblem'

/** 口号表，无重复。⚠ demo 自创 */
export const GUILD_SLOGANS: readonly string[] = [
  '同心断金，共守山门',
  '江湖路远，兄弟同行',
  '一刀一剑，护我家园',
  '聚是一团火，散作满天星',
  '贡献有道，功过有人记',
  '门中无大小，人人是栋梁',
  '守望相助，不负此生',
  '锋芒内敛，义气当先',
]

export function guildSlogan(guildName: string): string {
  const e = emblemOf(guildName)
  if (e === null) return ''
  const idx = (e.shapeIndex * EMBLEM_COLORS.length + e.colorIndex) % GUILD_SLOGANS.length
  return GUILD_SLOGANS[idx]
}
