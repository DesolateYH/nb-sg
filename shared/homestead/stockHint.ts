/**
 * 家园产出囤积提示文案（demo 自创）。
 *
 * 家园产出目前没有囤积上限的结算规则，这里只做**提示**：囤到 80% 提醒先去背包
 * 取用，囤满时建议先取用再收菜。上限 60 为 demo 自创。
 *
 * 纯派生：不进协议、不进存档。计数与上限非法时回落到安全值，不抛错。
 */

export const HOMESTEAD_STOCK_CAP = 60

export type StockLevel = 'ok' | 'near' | 'full'

export interface StockHint {
  level: StockLevel
  text: string
}

const validCap = (v: unknown): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v > 0

/** 计数：有限非负数超过安全整数时钳到 MAX_SAFE_INTEGER（远超上限，按满额）；其余非法值当 0 */
function countOf(v: unknown): number {
  if (typeof v !== 'number' || !Number.isFinite(v) || v < 0) return 0
  if (v > Number.MAX_SAFE_INTEGER) return Number.MAX_SAFE_INTEGER
  return Number.isSafeInteger(v) ? v : 0
}

export function stockHint(count: number, cap: number = HOMESTEAD_STOCK_CAP): StockHint {
  const c = validCap(cap) ? cap : HOMESTEAD_STOCK_CAP
  const n = countOf(count)
  if (n >= c) return { level: 'full', text: `产出囤满 ${c}/${c}，先去背包取用再收菜` }
  if (n * 5 >= c * 4) return { level: 'near', text: `产出快囤满 ${n}/${c}，记得先去背包取用` }
  return { level: 'ok', text: `产出 ${n}/${c}` }
}
