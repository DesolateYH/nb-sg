import { INVENTORY_SLOTS } from '../../shared/constants'
import { sellAllEstimateText } from '../../shared/economyText'
import { equipOf } from '../../shared/equip'
import { ITEMS, itemName, type ItemKind } from '../../shared/items'
import { wuzhuPurchases } from '../../shared/purchaseGuide'
import { resaleWarnText } from '../../shared/tradeGuide'
import type { ItemId } from '../../shared/types'
import type { InventorySlot } from '../../shared/types'

/**
 * 背包页开头那行摘要：**纯函数**，从背包格子现算，不另存一份状态。
 *
 * 原来只有「五铢 N（货币不占格子）」加一格格列表，玩家在满包前没有任何
 * 读数 —— 而「快满了要不要先清理」正是背包页最该回答的问题。分类件数
 * 也让「攒材料打造」这件事有进度可看，不用一格格点着数。
 *
 * 和 skillInfo.ts / targetSpots.ts 同一条规矩：数据现算、坏输入不抛错。
 */
export interface BagSummary {
  /** 占了几格（含不认识的物品 —— 它仍然格着位） */
  used: number
  total: number
  consumables: number
  equips: number
  materials: number
  /** 装备里有几件等级还不够穿 */
  locked: number
}

export function inventorySummary(
  inv: readonly InventorySlot[] | null | undefined, level: number,
): BagSummary {
  // Array.isArray 会把 readonly 数组收窄成 any[]，这里显式收回元素类型
  const slots: readonly InventorySlot[] = Array.isArray(inv)
    ? inv as readonly InventorySlot[]
    : []
  const out: BagSummary = {
    used: 0, total: INVENTORY_SLOTS, consumables: 0, equips: 0, materials: 0, locked: 0,
  }
  const lv = Number.isFinite(level) ? level : 1
  for (const s of slots) {
    if (!s || typeof s.itemId !== 'string') continue
    out.used++
    const def = Object.prototype.hasOwnProperty.call(ITEMS, s.itemId)
      ? ITEMS[s.itemId]
      : undefined
    if (!def) continue
    if (def.kind === 'consumable') out.consumables++
    else if (def.kind === 'material') out.materials++
    else if (def.kind === 'equip') {
      out.equips++
      const eq = equipOf(s.itemId)
      if (eq && lv < eq.level) out.locked++
    }
  }
  return out
}

/**
 * 背包坏槽审计 —— 把「这一格为什么没算进摘要」拆成几类可显示的计数。
 *
 * inventorySummary 遇到坏槽只是一声不响地跳过，玩家看到「用了 12 格」却数不出
 * 为什么和背包装的件数对不上（坏快照、滚动发布的新物品、旧存档缺字段）。
 * 审计层把每一类坏法分开数，背包页才能给出「坏数据 N 格已忽略」这种能解释
 * 落差的读数。仍是纯函数，坏输入退化成全 0，不抛错。
 */
export type SlotHealth = 'ok' | 'phantom' | 'missing-id' | 'unknown-id' | 'bad-count'

/**
 * 单格健康分类 —— 审计层与任何「这一格能不能用」的判断共用同一份判据。
 * 优先级与 inventorySummary 一致：先看 id 是不是字符串，再看认不认识，
 * 最后才看 count；原型链键（toString 等）走 hasOwnProperty，不算认识。
 */
export function slotHealthOf(s: InventorySlot | null | undefined): SlotHealth {
  if (!s || typeof s !== 'object') return 'phantom'
  if (typeof s.itemId !== 'string') return 'missing-id'
  if (!Object.prototype.hasOwnProperty.call(ITEMS, s.itemId)) return 'unknown-id'
  if (!Number.isFinite(s.count) || s.count < 0) return 'bad-count'
  return 'ok'
}

export interface SlotAudit {
  /** 数组长度（含空位） */
  total: number
  /** itemId 是字符串的槽位数 —— 与 inventorySummary.used 同一套判定 */
  used: number
  /** 槽位是对象但 itemId 不是字符串 */
  missingId: number
  /** itemId 是字符串但 ITEMS 里查不到（含原型链键） */
  unknownId: number
  /** 物品认识但 count 非有限或负数 */
  badCount: number
  /** 空位：null / undefined / 非对象 */
  phantom: number
}

export function inventorySlotAudit(inv: readonly InventorySlot[] | null | undefined): SlotAudit {
  const out: SlotAudit = {
    total: 0, used: 0, missingId: 0, unknownId: 0, badCount: 0, phantom: 0,
  }
  if (!Array.isArray(inv)) return out
  out.total = inv.length
  for (const s of inv) {
    const h = slotHealthOf(s)
    if (h === 'phantom') { out.phantom++; continue }
    if (h === 'missing-id') { out.missingId++; continue }
    out.used++
    if (h === 'unknown-id') out.unknownId++
    else if (h === 'bad-count') out.badCount++
  }
  return out
}

/**
 * 物品 id → 它的 kind。**纯函数**，坏 id（坏快照、滚动发布的新物品、原型键）
 * 退化成 `'unknown'` 而不是让 `ITEMS[id].kind` 把整页打白。背包页靠它决定
 * 一格能不能点「使用」。
 */
export function itemKindOf(id: string | null | undefined): ItemKind | 'unknown' {
  if (typeof id !== 'string' || !Object.prototype.hasOwnProperty.call(ITEMS, id)) {
    return 'unknown'
  }
  return ITEMS[id as ItemId]?.kind ?? 'unknown'
}

/**
 * 背包里某种物品一共有几件。**纯函数，从背包现算**：商店页「买」那一行
 * 要顺手报出「已有 N」，省得玩家为了知道自己有几瓶药来回翻背包。
 * 同一物品多行累加，坏读数与坏快照按 0 处理。
 */
export function ownedCount(
  inv: readonly InventorySlot[] | null | undefined, id: ItemId,
): number {
  if (!Array.isArray(inv)) return 0
  let n = 0
  for (const s of inv) {
    if (!s || s.itemId !== id) continue
    if (!Number.isFinite(s.count) || s.count < 0) continue
    const part = Math.floor(s.count)
    // 1e308 这类「参数有限、结果越界」的坏读数按 0 处理，别让它进累加。
    if (!Number.isSafeInteger(part)) continue
    n += part
  }
  // 多个安全整数相加仍可能丢精度（40 × MAX_SAFE_INTEGER）；整单退化而不是
  // 把一个已经不许确的数显示成「已有 N」。
  return Number.isSafeInteger(n) ? n : 0
}

/**
 * 背包占用摘要 → 要不要预警、写什么。**纯函数**。
 *
 * 摘要里已经有「占用 N/M」，但那是个静态数字，玩家得自己换算「还剩几格、
 * 满了没有」—— 而掉在地上的东西捡不进来这件事只在服务端拒绝时才知道，
 * 那时候人已经在野外，回背包清理一趟是白跑。把这件事提前到背包页那一眼。
 */
export type BagFill = 'ok' | 'nearly' | 'full'

export interface BagFillState {
  fill: BagFill
  /** 需要警告时的文案，否则空串 */
  text: string
}

export function bagFillState(summary: BagSummary): BagFillState {
  const total = summary && Number.isFinite(summary.total) ? summary.total : 0
  const used = summary && Number.isFinite(summary.used) ? summary.used : 0
  if (total <= 0) return { fill: 'ok', text: '' }
  const free = total - used
  if (free <= 0) {
    return {
      fill: 'full',
      text: '背包满了 —— 路上掉的东西会留在地上，先卖给货郎或用掉一些',
    }
  }
  if (free <= 2) {
    return { fill: 'nearly', text: `快满了（只剩 ${free} 格）—— 想留的材料先想好` }
  }
  return { fill: 'ok', text: '' }
}

/**
 * 背包页「全卖可得多少」的一行报价。文案与逐格卖价都来自 shared/economyText
 * 的 BUYBACK 表，不会出现页头一个数、卖货按钮另一数的情况。
 */
export function bagSellEstimateLine(inv: readonly InventorySlot[] | null | undefined): string {
  return sellAllEstimateText(inv as readonly { itemId: ItemId; count: number }[])
}

/**
 * 商店页「手上的钱够买几件」的一行。取整口径与货郎实际扣款同源
 * （shared/purchaseGuide 读 STOCK），坏五铢 / 不卖的东西不画这一行。
 */
export function shopBuyPowerLine(wuzhu: number, item: ItemId): string {
  const n = wuzhuPurchases(wuzhu, item)
  return n > 0 ? `${itemName(item)}：手上的五铢够买 ${n} 件` : ''
}

/**
 * 卖全部按钮上的防手滑提示：卖出再买回净亏多少，来自 shared/tradeGuide
 * 的 resaleLoss。货郎不收/不卖的东西没有差额，返回空串。
 */
export function shopResaleLine(item: ItemId): string {
  return resaleWarnText(item)
}
