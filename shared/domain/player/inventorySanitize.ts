import { INVENTORY_SLOTS } from '../../constants'
import { ITEMS } from '../../items'
import type { InventorySlot, ItemId } from '../../types'

/**
 * 背包槽位的唯一净化口径。
 *
 * 存档有两条入口：`Store.parseInventory`（SQLite 适配层）与 `restoreProfile`
 * （领域入口，离线待保存那份是 `profileOf` 的原样拷贝、根本不经过仓储）。
 * 只守其中一条，另一条就能把原型链 itemId、非整数 count、货币格、超格数
 * 这些坏槽位直接送进活着的角色。所以规则只写在这一处，两条入口共用。
 *
 * 判据与 server/inventory.ts 的 validSlot / addItem 对齐：认得的物品 id、
 * 正整数且安全的 count、不可堆叠的一格只留一件、货币不占格、最多
 * INVENTORY_SLOTS 格。不可堆叠的夹回一件而不是整条丢掉 —— 丢掉等于把
 * 玩家身上那件装备弄没了。
 */
export function sanitizeInventory(raw: unknown): InventorySlot[] {
  if (!Array.isArray(raw)) return []
  const out: InventorySlot[] = []
  for (const item of raw) {
    if (out.length >= INVENTORY_SLOTS) break
    if (typeof item !== 'object' || item === null) continue
    const o = item as Record<string, unknown>
    // 必须查自有键：'__proto__' in ITEMS / 'constructor' in ITEMS 都是 true，
    // 原型链上的名字会被当成道具，之后读 .stackable 拿到的是 undefined 或函数
    if (typeof o.itemId !== 'string' || !Object.prototype.hasOwnProperty.call(ITEMS, o.itemId)) continue
    // 五铢是货币，从不在背包里占格子
    if (o.itemId === 'wuzhu') continue
    if (!Number.isInteger(o.count) || (o.count as number) <= 0) continue
    const count = ITEMS[o.itemId as ItemId].stackable ? (o.count as number) : 1
    // 超出安全整数范围的堆叠减一后可能仍是原数，药品会用不完
    if (!Number.isSafeInteger(count)) continue
    out.push({ itemId: o.itemId as ItemId, count })
  }
  return out
}
