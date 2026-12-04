/**
 * 同一件货三条出路每件到手各多少，哪条最多。纯函数；不进协议/存档。
 *
 * 摆摊 = perUnitNet（单价 - 交易税）；寄售 = consignmentPayout（单价 - 8% 手续费）；
 * 卖给货郎 = BUYBACK 收购价（与单价无关）。三者口径都来自既有模块，这里只做并排比较。
 * 不计摊位费与寄售押金（那是按批收的，见 stallProfit / consignVsNpc）。
 * 计划调用方：摆摊 / 寄售面板的「哪里卖最多」一行（尚未接线）。
 */
import { consignmentPayout } from './consignment'
import { BUYBACK } from './npc'
import { perUnitNet } from './stallProfit'

export type SellChannel = 'stall' | 'consign' | 'npc'

export interface SellChannelBest {
  /** 摆摊每件到手 */
  stall: number
  /** 寄售每件到手 */
  consign: number
  /** 货郎收购价；货郎不收这件货（含原型链键）时为 null */
  npc: number | null
  /** 到手最多的一条；持平时按 stall、consign、npc 的顺序取第一个 */
  best: SellChannel
}

/** 单价非正整数返回 null。itemId 不是货郎收的物品时只在摆摊与寄售之间比。 */
export function sellChannelBest(itemId: string, ask: number): SellChannelBest | null {
  const stall = perUnitNet(ask)
  if (stall === null) return null
  const consign = consignmentPayout(ask)
  const npc = typeof itemId === 'string' && Object.prototype.hasOwnProperty.call(BUYBACK, itemId)
    ? (BUYBACK[itemId as keyof typeof BUYBACK] ?? null)
    : null
  let best: SellChannel = 'stall'
  let bestVal = stall
  if (consign > bestVal) {
    best = 'consign'
    bestVal = consign
  }
  if (npc !== null && npc > bestVal) best = 'npc'
  return { stall, consign, npc, best }
}
