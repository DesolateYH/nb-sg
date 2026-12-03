/**
 * 玩家市价与货郎买卖价对照：一眼看出「这东西在玩家那儿是该找货郎买，还是该卖给货郎」。
 *
 * 纯函数，两端都能调；不进协议、不进存档。只比价，不改任何价表。
 * 价表全部来自 shared/npc.ts（STOCK 货郎售价、BUYBACK 货郎收购价），不引入第二套物价。
 * 计划调用方：摊位与拍卖行情面板的一行提示（尚未接线）。
 */
import { BUYBACK, STOCK } from './npc'

/**
 * 玩家市价（成交均价）相对货郎的买卖价，给出一行提示。
 * - 市价高于货郎售价：直接向货郎买更省
 * - 市价低于货郎收购价：卖给货郎更划算
 * - 其余（落在买卖价之间）或物品不认识、市价非法：返回空串
 * 货郎只卖或只收的物品，只会出现对应那一种提示。
 */
export function npcPriceHint(itemId: string, marketAvg: number): string {
  if (typeof itemId !== 'string') return ''
  if (!Number.isSafeInteger(marketAvg) || marketAvg < 0) return ''
  if (Object.prototype.hasOwnProperty.call(STOCK, itemId)) {
    const sell = STOCK[itemId as keyof typeof STOCK]
    if (sell !== undefined && marketAvg > sell) {
      return `玩家市价 ${marketAvg} 高于货郎售价 ${sell}，直接向货郎买更省`
    }
  }
  if (Object.prototype.hasOwnProperty.call(BUYBACK, itemId)) {
    const buy = BUYBACK[itemId as keyof typeof BUYBACK]
    if (buy !== undefined && marketAvg < buy) {
      return `玩家市价 ${marketAvg} 低于货郎收购价 ${buy}，卖给货郎更划算`
    }
  }
  return ''
}
