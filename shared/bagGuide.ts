/**
 * 背包视图：把背包格子按物品种类分组、统计，供 UI 分区展示。
 *
 * 全部纯函数；输入是快照/存档里的背包（外部输入），坏槽位一律跳过。
 */
import { ITEMS, type ItemKind } from './items'
import { INVENTORY_SLOTS } from './constants'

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

/**
 * 背包里每个 ItemKind 占了几格（不是几件——一格可堆叠多件）。
 *
 * 背包页顶部「消耗品 2 / 材料 1 / 装备 1 / 货币 0」那种分区计数用。
 * 与 inventoryGroup 同一套守门：坏槽位、未知 id、原型链键跳过。
 */
export function inventoryKindCounts(
  inv: unknown,
): Record<ItemKind, number> {
  const counts: Record<ItemKind, number> = {
    currency: 0, consumable: 0, material: 0, equip: 0,
  }
  if (!Array.isArray(inv)) return counts
  for (const s of inv) {
    if (!s || typeof s !== 'object') continue
    const slot = s as Record<string, unknown>
    if (typeof slot.itemId !== 'string') continue
    if (!Number.isSafeInteger(slot.count) || (slot.count as number) <= 0) continue
    if (!Object.prototype.hasOwnProperty.call(ITEMS, slot.itemId)) continue
    counts[ITEMS[slot.itemId as keyof typeof ITEMS].kind]++
  }
  return counts
}

/**
 * 背包占用一行文案：「3/8 格」，满时加「背包已满」提示。
 * 供背包页顶部显示。非有限/负数/小数归零；超过上限夹到上限。
 */
export function bagFullText(used: number): string {
  const n = Number.isFinite(used) && used > 0 ? Math.floor(used) : 0
  const capped = Math.min(n, INVENTORY_SLOTS)
  const base = `${capped}/${INVENTORY_SLOTS} 格`
  return capped >= INVENTORY_SLOTS ? `背包已满 ${base}` : base
}
