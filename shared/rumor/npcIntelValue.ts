/**
 * 情报价值 —— 一条消息值多少，以及它值不值这个价，纯数据。
 *
 * ⚠ 价值数值 demo 自创。不进协议存档。
 */
export const VALUES: Record<string, number> = {
  '旧道': 8,
  '残玉': 4,
  '守字碑': 7,
  '渡口': 3,
}

const has = (v: unknown): v is string =>
  typeof v === 'string' && Object.prototype.hasOwnProperty.call(VALUES, v)
const clean = (v: number): number =>
  Number.isFinite(v) && v >= 0 && Number.isInteger(v) ? v : -1

/** 情报价值，未知给 0 */
export function valueOf(id: unknown): number {
  return has(id) ? VALUES[id] : 0
}

/** 全部情报 id */
export function valuedRumors(): string[] {
  return Object.keys(VALUES)
}

/** 价值是否不低于门槛 */
export function isValuable(id: unknown, min: number = 0): boolean {
  if (!has(id)) return false
  const m = clean(min)
  return m >= 0 && VALUES[id] >= m
}

/** 价值名次（从 1 起，并列按 id 序），未知给 0 */
export function valueRank(id: unknown): number {
  if (!has(id)) return 0
  const sorted = valuedRumors().sort((a, b) => VALUES[b] - VALUES[a] || a.localeCompare(b))
  return sorted.indexOf(id as string) + 1
}

/** 一行可读，未知给空串 */
export function valueLine(id: unknown): string {
  if (!has(id)) return ''
  return `${id}：价值 ${VALUES[id]}（第 ${valueRank(id)}）`
}
