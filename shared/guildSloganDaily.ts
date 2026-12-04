/**
 * 帮会口号的日轮换（纯派生，帮会名片每天换一句口号看着更鲜活）。
 *
 * 第 0 日取 guildSlogan 同一句（同一帮会名的基础下标），之后每日顺延一句，
 * 绕口号表一圈后回到基础句。日序号由调用方传入，两端各算各的，不进协议、不进存档。
 * 非整数或非有限的日序号退回基础口号；空名或非字符串名给空串。
 * 计划调用方：帮会名片的口号行。⚠ 轮换步长（每日 +1）是 demo 自创。
 */
import { EMBLEM_COLORS, emblemOf } from './guildEmblem'
import { GUILD_SLOGANS, guildSlogan } from './guildSlogan'

export function guildSloganOfDay(guildName: string, dayIndex: number): string {
  const base = guildSlogan(guildName)
  if (base === '' || !Number.isSafeInteger(dayIndex)) return base
  const e = emblemOf(guildName)
  if (e === null) return base
  const n = GUILD_SLOGANS.length
  const baseIdx = (e.shapeIndex * EMBLEM_COLORS.length + e.colorIndex) % n
  // 先把日序号折进 [0, n)，再与基础下标相加，避免大数相加丢精度
  const shift = ((dayIndex % n) + n) % n
  return GUILD_SLOGANS[(baseIdx + shift) % n]
}
