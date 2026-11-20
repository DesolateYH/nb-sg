/**
 * 背包视图：把背包格子按物品种类分组、统计，供 UI 分区展示。
 *
 * 全部纯函数；输入是快照/存档里的背包（外部输入），坏槽位一律跳过。
 */
import { ITEMS, type ItemKind } from './items'

export type InventoryGroups = Record<ItemKind, { itemId: string; count: number }[]>

const emptyGroups = (): InventoryGroups => ({
  currency: [], consumable: [], material: [], equip: [],
})

/**
 * 把背包按物品种类分组，供背包页分区展示（消耗品 / 装备 / 材料 / 货币）。
 *
 * 一格进哪组只看 ITEMS 表的 kind；认不出（原型链键、未知 id）、坏数量
 * （非正整数）、坏槽位（null / 缺 itemId）一律跳过——这些本不该在背包里，
 * 但存档与快照是外部输入，不能让它们把整页弄崩。
 */
export function inventoryGroup(inv: unknown): InventoryGroups {
  const out = emptyGroups()
  if (!Array.isArray(inv)) return out
  for (const s of inv) {
    if (!s || typeof s !== 'object') continue
    const slot = s as Record<string, unknown>
    if (typeof slot.itemId !== 'string') continue
    if (!Number.isSafeInteger(slot.count) || (slot.count as number) <= 0) continue
    if (!Object.prototype.hasOwnProperty.call(ITEMS, slot.itemId)) continue
    const kind = ITEMS[slot.itemId as keyof typeof ITEMS].kind
    out[kind].push({ itemId: slot.itemId, count: slot.count as number })
  }
  return out
}
