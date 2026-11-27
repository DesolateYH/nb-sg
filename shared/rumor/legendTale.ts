/**
 * 江湖传奇 —— 长篇故事条目，按等级解锁阅读，纯数据。
 *
 * ⚠ 故事与门槛 demo 自创。不进协议存档。
 */
export interface Legend {
  id: string
  title: string
  text: string
  minLevel: number
}

export const LEGENDS: readonly Legend[] = [
  { id: 'oldroad', title: '旧道遗事', text: '有人从谷壁缝里挤出去，回来说外面还有一条路。', minLevel: 5 },
  { id: 'iron', title: '一炉赤铁', text: '老匠人守着炉火四十年，只为一把没能打完的剑。', minLevel: 8 },
] as const

const BY_ID = new Map<string, Legend>(LEGENDS.map((l) => [l.id, l]))

const isId = (v: unknown): v is string =>
  typeof v === 'string' && BY_ID.has(v)

/** 传奇（副本），未知给 null */
export function legendOf(id: unknown): Legend | null {
  if (!isId(id)) return null
  const l = BY_ID.get(id)
  return l ? { ...l } : null
}

/** 全部传奇 id */
export function legendIds(): string[] {
  return LEGENDS.map((l) => l.id)
}

/** 传奇数 */
export function legendCount(): number {
  return LEGENDS.length
}

/** 是否真实传奇 id */
export function isLegend(id: unknown): boolean {
  return isId(id)
}

/** 一行可读，未知给空串 */
export function legendLine(id: unknown): string {
  const l = legendOf(id)
  return l ? `${l.title}：${l.text}` : ''
}
