/**
 * 交易提示：把「卖出再买回亏多少」写成一句防手滑提示。纯函数；不进协议/存档。
 */
import { resaleLoss } from './priceGuide'
import type { ItemId } from './types'

/**
 * 一件东西卖掉再买回来净亏多少五铢的一行提醒。
 *
 * 玩家在货郎前可能把「买入」和「卖出」看反，结果白亏一截。这里把
 * resaleLoss 的差额写成一句能读的话。货郎不卖 / 不收 / 认不出的 id 返回空串。
 */
export function resaleWarnText(id: ItemId): string {
  const loss = resaleLoss(id)
  if (!loss || loss.loss <= 0) return ''
  return `卖出再买回亏 ${loss.loss} 五铢，确认要卖吗`
}
