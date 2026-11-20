/**
 * 打造顾问：把「造一件值不值」讲成玩家能读的话。
 *
 * 纯函数；不进协议、不进存档。数值取自 shared/craft.ts / equip.ts / npc.ts。
 * ⚠ 造物数值是 demo 自创（装备表无官方出处）。
 */
import { equipOf } from './equip'
import { isCrafted, type Recipe } from './craft'
import { BUYBACK, STOCK } from './npc'
import type { ItemId } from './types'

const ATTR_LABEL: Record<string, string> = {
  wuli: '武力', zhili: '智力', tizhi: '体质', minjie: '敏捷',
}

/**
 * 一件造物比「同部位里货郎卖的最好的那件」强多少（按加成差值）。
 *
 * 同部位对照才有意义：造物是 12 级档，应该和 6 级店货比，而不是 1 级新手装。
 * 对每个属性算造物加成 - 店货加成，只列出增加的项。认不出或不是造物返回空串。
 */
export function craftUpgradeText(out: ItemId): string {
  if (typeof out !== 'string' || !isCrafted(out)) return ''
  const crafted = equipOf(out)
  if (!crafted) return ''
  const parts: string[] = []
  for (const attr of ['wuli', 'zhili', 'tizhi', 'minjie'] as const) {
    const craftedVal = crafted.bonus[attr] ?? 0
    if (craftedVal <= 0) continue
    let bestStore = 0
    for (const id of Object.keys(STOCK_EQUIPS) as ItemId[]) {
      const eq = equipOf(id)
      if (!eq || eq.part !== crafted.part) continue
      bestStore = Math.max(bestStore, eq.bonus[attr] ?? 0)
    }
    const delta = craftedVal - bestStore
    if (delta > 0) parts.push(`${ATTR_LABEL[attr]} +${delta}`)
  }
  return parts.length ? parts.join(' ') : ''
}

/** 货郎在卖的东西当店货对照表（非装备在 equipOf 处会被过滤掉） */
const STOCK_EQUIPS: Record<string, number> = STOCK

/**
 * 一张配方所需材料的「市价」= 每样材料回收价 × 件数之和。
 *
 * 让「采来打造」和「直接买」有个能对照的成本数。货郎不收的材料（造物等）
 * 与坏条目跳过；坏配方 / 缺 costs 返回 0。
 */
export function recipeMaterialValue(recipe: Recipe | null | undefined): number {
  if (!recipe || typeof recipe !== 'object' || !Array.isArray(recipe.costs)) return 0
  let total = 0
  for (const c of recipe.costs) {
    if (!c || typeof c.itemId !== 'string') continue
    if (!Number.isSafeInteger(c.count) || c.count <= 0) continue
    if (!Object.prototype.hasOwnProperty.call(BUYBACK, c.itemId)) continue
    const price = BUYBACK[c.itemId]
    if (price === undefined || !Number.isFinite(price)) continue
    total += price * c.count
  }
  return Number.isSafeInteger(total) ? total : 0
}
