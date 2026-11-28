/**
 * 声望获取 —— 做某些事能涨多少声望，纯数据。
 *
 * ⚠ 行为与增量 demo 自创。不进协议存档。
 */
export const GAINS: Record<string, number> = {
  '交差': 5,
  '击败精英': 8,
  '踏勘驿站': 3,
  '结义': 10,
  '拜师': 6,
}

const has = (v: unknown): v is string =>
  typeof v === 'string' && Object.prototype.hasOwnProperty.call(GAINS, v)

/** 某行为的声望增量，未知给 0 */
export function gainOf(action: unknown): number {
  return has(action) ? GAINS[action] : 0
}

/** 是否计入声望的行为 */
export function isRepAction(action: unknown): boolean {
  return has(action)
}

/** 全部行为 id */
export function gainActions(): string[] {
  return Object.keys(GAINS)
}

/** 累计一组行为的声望，坏计数按 0 */
export function repFrom(entries: readonly { action: string; count: number }[]): number {
  if (!Array.isArray(entries)) return 0
  let total = 0
  for (const e of entries) {
    if (!e || typeof e !== 'object') continue
    if (!has(e.action)) continue
    if (!Number.isFinite(e.count) || e.count < 0 || !Number.isInteger(e.count)) continue
    total += GAINS[e.action] * e.count
  }
  return Number.isSafeInteger(total) ? total : 0
}

/** 一行可读，未知给空串 */
export function gainLine(action: unknown): string {
  if (!has(action)) return ''
  return `${action}：+${GAINS[action]} 声望`
}
