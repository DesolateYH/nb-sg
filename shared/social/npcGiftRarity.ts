/**
 * NPC 赠礼稀有度 —— 什么东西拿得出手，纯数据。
 *
 * ⚠ 稀有度数值 demo 自创。不进协议存档。
 */
export const RARITIES: Record<string, number> = {
  'huyufu': 9,
  'chitiekuang': 6,
  'jinchuangyao': 4,
  'zhusun': 2,
}

const has = (v: unknown): v is string =>
  typeof v === 'string' && Object.prototype.hasOwnProperty.call(RARITIES, v)

/** 稀有度，未知给 0 */
export function rarityOf(item: unknown): number {
  return has(item) ? RARITIES[item] : 0
}

/** 稀有度（同 rarityOf） */
export function rarityScore(item: unknown): number {
  return rarityOf(item)
}

/** 按稀有度降序的物品 id */
export function rarityItems(): string[] {
  return Object.keys(RARITIES).sort((a, b) => RARITIES[b] - RARITIES[a] || a.localeCompare(b))
}

/** 是否稀罕（>=6） */
export function isRare(item: unknown): boolean {
  return rarityOf(item) >= 6
}

/** 一行可读，未知给空串 */
export function rarityLine(item: unknown): string {
  if (!has(item)) return ''
  return `${item}：稀有度 ${RARITIES[item]}`
}
