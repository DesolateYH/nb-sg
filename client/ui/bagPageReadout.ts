/**
 * 背包页一眼的完整读数 —— 把既有的占用摘要、满包预警、坏槽审计与页签角标
 * 收进一个纯函数，避免每个调用点各自拼一遍、漏掉其中一项。
 *
 * 关键动机：坏槽（坏快照 / 滚动发布的新物品）仍占格，玩家看到「用了 N/M」
 * 却数不出为什么和件数对不上。把「坏数据几格已忽略」放进同一份读数，
 * 背包页就能解释落差。全部从既有纯函数现算，不进协议、不进存档。
 */
import {
  inventorySummary, inventorySlotAudit, bagFillState,
  type BagSummary, type SlotAudit, type BagFillState,
} from './bagInfo'
import { bagFullBadgeOf } from './menuBadges'
import type { InventorySlot } from '../../shared/types'

export interface BagPageReadout {
  summary: BagSummary
  fill: BagFillState
  audit: SlotAudit
  /** 菜单背包页签角标：满了才亮 */
  badge: boolean
  /** 坏数据提示；没有坏槽时为空串 */
  note: string
}

/** 坏槽总数 = 数组长度 - 正常格；与 inventorySlotAudit 的分类互补 */
function badSlotCount(a: SlotAudit): number {
  return a.missingId + a.unknownId + a.badCount + a.phantom
}

export function bagPageReadout(
  inv: readonly InventorySlot[] | null | undefined, level: number,
): BagPageReadout {
  const summary = inventorySummary(inv, level)
  const audit = inventorySlotAudit(inv)
  const fill = bagFillState(summary)
  const bad = badSlotCount(audit)
  return {
    summary,
    fill,
    audit,
    badge: bagFullBadgeOf(summary),
    note: bad > 0
      ? `有 ${bad} 格坏数据已忽略（${audit.phantom} 空格 / ${audit.missingId} 缺 id / ${audit.unknownId} 不认识 / ${audit.badCount} 件数异常）`
      : '',
  }
}
