import { ITEMS } from './items'
import { BUYBACK } from './npc'
import type { ItemId } from './types'

/**
 * 生活职业产物的用途与价值 —— 把「加工出来的东西有什么用」讲成能查的数。
 *
 * ⚠ 全部数值 demo 自创：官方考据文档 qq-sanguo-official-data.md §5 把生活技能
 * 列为未读完的缺口，没有加工物价目，故这里按玩法定：加工每深一级，价值比吃掉
 * 的原料高一点；副产品是碎料，不值得单独跑一趟。
 *
 * 纯函数，不进协议 / 不进存档。所有通道都是**现成的**：
 *   - 卖 —— BUYBACK（lifeProducts 只是读它，没另存一份价）
 *   - 用 —— ITEMS[id].use（回春散的 heal 直接走 handleUseItem 既有分支）
 *   - 画 —— ICON_OF / TINT_OF（上一轮已补齐）
 */

/** 四件半成品 */
const HALF: readonly ItemId[] = ['zhusi', 'lugao', 'yufen', 'tieding']
/** 两件成品 */
const FINAL: readonly ItemId[] = ['huichunsan', 'yufu']
/** 四件副产品 */
const SIDE: readonly ItemId[] = ['zhuxie', 'luzha', 'suiyu', 'kuangzha']

const TIER_OF = new Map<ItemId, string>([
  ...HALF.map((id) => [id, '半成品'] as const),
  ...FINAL.map((id) => [id, '成品'] as const),
  ...SIDE.map((id) => [id, '副产品'] as const),
])

/** 是不是生活职业加工产物。原型链键 / 非字符串不算 */
export function isLifeProduct(id: unknown): boolean {
  return typeof id === 'string' && TIER_OF.has(id as ItemId)
}

/** 半成品 / 成品 / 副产品；原料与坏输入返回空串 */
export function productTier(id: unknown): string {
  if (typeof id !== 'string') return ''
  return TIER_OF.get(id as ItemId) ?? ''
}

/** 产物的货郎收购价；非产物 / 坏输入给 0 */
export function productValue(id: unknown): number {
  if (!isLifeProduct(id)) return 0
  if (!Object.prototype.hasOwnProperty.call(BUYBACK, id as ItemId)) return 0
  const price = BUYBACK[id as ItemId]
  return typeof price === 'number' && Number.isFinite(price) ? price : 0
}

/** 产物用法；回春散说回多少血，其余说能卖多少钱 */
export function productUseText(id: unknown): string {
  if (!isLifeProduct(id)) return ''
  if ((id as ItemId) === 'huichunsan') {
    const amount = healAmountOf(id)
    return amount > 0 ? `恢复 ${amount} 点生命` : ''
  }
  const value = productValue(id)
  return value > 0 ? `可卖给货郎换 ${value} 五铢` : ''
}

/** 一件东西的回血量，直接读 ITEMS[id].use —— 不另抄一份数字 */
export function healAmountOf(id: unknown): number {
  if (typeof id !== 'string'
    || !Object.prototype.hasOwnProperty.call(ITEMS, id as ItemId)) return 0
  const use = ITEMS[id as ItemId].use
  if (!use || use.kind !== 'heal') return 0
  return Number.isFinite(use.amount) && use.amount > 0 ? use.amount : 0
}
