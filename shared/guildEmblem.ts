/**
 * 帮会徽记（纯数据，全新帮会玩法）。
 *
 * 由帮会名确定性地派生出一枚徽记（形状 + 底色），两端各自现算即得同一结果，
 * 不进协议、不进存档。哈希用 FNV-1a 32 位，不用 Math.random，保证可复现。
 * ⚠ 形状名与色名是 demo 自创——官方无帮会徽记考据。
 */

/** 形状表。⚠ demo 自创 */
export const EMBLEM_SHAPES = ['盾', '剑', '鹤', '莲', '云', '鼎'] as const

/** 底色表。⚠ demo 自创 */
export const EMBLEM_COLORS = ['朱', '黛', '金', '翠', '墨', '银'] as const

export interface GuildEmblem {
  shape: string
  color: string
  shapeIndex: number
  colorIndex: number
}

/** FNV-1a 32 位哈希，按 UTF-16 码元逐个混入 */
export function fnv1a(s: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 0x01000193) >>> 0
  }
  return h >>> 0
}

/** 帮会名 → 徽记。非字符串或空串给 null */
export function emblemOf(guildName: string): GuildEmblem | null {
  if (typeof guildName !== 'string' || guildName.length === 0) return null
  const h = fnv1a(guildName)
  const shapeIndex = h % EMBLEM_SHAPES.length
  const colorIndex = (h >>> 16) % EMBLEM_COLORS.length
  return {
    shape: EMBLEM_SHAPES[shapeIndex],
    color: EMBLEM_COLORS[colorIndex],
    shapeIndex,
    colorIndex,
  }
}
