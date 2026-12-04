/**
 * 寄售一批到手 vs 货郎整批收购：同一批货，寄售划不划算。纯函数；不进协议/存档。
 *
 * 寄售一批 = 每件按 consignmentPayout 扣 8% 手续费，再扣一次上架押金（按不退计，保守）。
 * 货郎一批 = 收购价 × 件数（BUYBACK 口径，与 liquidationValue 一致）。
 * 只比两边的数，不替代真实成交。计划调用方：寄售面板的「到手对比」一行（尚未接线）。
 */
import { consignmentDeposit, consignmentPayout } from './consignment'
import { BUYBACK } from './npc'

export interface ConsignVsNpc {
  units: number
  /** 寄售一批到手 = 件数 × 每件到手 - 上架押金，可为负 */
  consignNet: number
  /** 货郎整批收购价 */
  npc: number
  better: 'consign' | 'npc' | 'tie'
  diff: number
}

/**
 * 货郎不收的物品（含原型链键）、单价非正整数、件数非正整数，或乘积超出安全整数，返回 null。
 * 押金的格数与时长沿用 consignment.ts 的夹取规则，与真实上架收费一致。
 */
export function consignVsNpc(
  itemId: string,
  ask: number,
  units: number,
  slots: number,
  durationMin: number,
): ConsignVsNpc | null {
  if (typeof itemId !== 'string' || !Object.prototype.hasOwnProperty.call(BUYBACK, itemId)) return null
  const price = BUYBACK[itemId as keyof typeof BUYBACK]
  if (price === undefined || !Number.isSafeInteger(price) || price < 1) return null
  if (!Number.isSafeInteger(ask) || ask < 1) return null
  if (!Number.isSafeInteger(units) || units < 1) return null
  const gross = consignmentPayout(ask) * units
  if (!Number.isSafeInteger(gross)) return null
  const consignNet = gross - consignmentDeposit(slots, durationMin)
  const npc = price * units
  if (!Number.isSafeInteger(npc)) return null
  const better = consignNet > npc ? 'consign' : consignNet < npc ? 'npc' : 'tie'
  return { units, consignNet, npc, better, diff: Math.abs(consignNet - npc) }
}
