/**
 * 物价指引：把货郎的买卖价表（shared/npc.ts）读成人能用的判断。
 *
 * 全部是纯函数，两端都能调；不进协议、不进存档。
 * ⚠ 本模块所有价格都来自 demo 自创的价目表，官方考据文档没有物价数据。
 */
import { BUYBACK, STOCK } from './npc'
import { ITEMS } from './items'
import { MOBS } from './mobs'
import type { ItemId, MobType } from './types'

export interface ResaleLoss {
  /** 货郎卖给我们的价 */
  buy: number
  /** 货郎收回去的价 */
  sell: number
  /** 转手一次的净亏，buy - sell */
  loss: number
  /** 亏损百分比，四舍五入到整数（demo 展示用） */
  lossPct: number
}

/**
 * 一件货郎在卖的东西「买进来再卖回去」亏多少。
 *
 * 价值在于把那条「收购价一律低于出售价」的规矩**变成玩家能读到的数**：
 * 商店页看到的是两个孤立的数字，这里说的是「这一下要亏掉一半」。
 * 认不出（非字符串、原型链键、没在卖 / 不收的）一律 null。
 */
export function resaleLoss(id: ItemId): ResaleLoss | null {
  if (typeof id !== 'string') return null
  if (!Object.prototype.hasOwnProperty.call(STOCK, id)) return null
  if (!Object.prototype.hasOwnProperty.call(BUYBACK, id)) return null
  const buy = STOCK[id]
  const sell = BUYBACK[id]
  if (buy === undefined || sell === undefined) return null
  if (!Number.isFinite(buy) || !Number.isFinite(sell)) return null
  const loss = buy - sell
  return { buy, sell, loss, lossPct: Math.round((loss / buy) * 100) }
}

/**
 * 把转手亏损写成一行玩家能读的话，供商店页每个物品下方那行提示用。
 * 复用 resaleLoss 的判据：认不出（原型键、不卖/不收、非字符串）返回空串，
 * 调用方据此不画这行。格式固定，两端共用同一份文案。
 */
export function resaleLossText(id: ItemId): string {
  const r = resaleLoss(id)
  if (!r) return ''
  return `买 ${r.buy} · 卖出回收 ${r.sell} · 转手亏 ${r.loss}（${r.lossPct}%）`
}

/**
 * 找出「收购价 >= 售价」的物品 id —— 这类物品在货郎面前来回买卖就能凭空印五铢。
 *
 * 正常价表下应为空（tests/shop.test.ts 逐条断言收购价低于售价）；把那条不变量
 * 变成可调用的守门，价表被误改（含小数、NaN、Infinity）时能立刻报出具体 id。
 * 两张表都可注入，便于用坏表验证「确实检得出来」。缺收购价的物品跳过。
 */
export function sellIntegrity(
  stock: Record<string, number> = STOCK,
  buyback: Record<string, number> = BUYBACK,
): string[] {
  const bad: string[] = []
  for (const id of Object.keys(stock)) {
    if (!Object.prototype.hasOwnProperty.call(buyback, id)) continue
    const buy = stock[id]
    const sell = buyback[id]
    if (!Number.isFinite(buy) || !Number.isFinite(sell)) continue
    if (sell >= buy) bad.push(id)
  }
  return bad
}

/**
 * 货郎在卖的东西按买价从高到低排，供商店页「攒钱目标」列表用。
 *
 * 返回新数组（不就地排 STOCK——那是全局表，就地排会污染其它读者）；
 * 非有限价格剔除，排序稳定性交给 Array.sort（相同价格保持书写顺序）。
 */
export function priceRank(
  stock?: Record<string, number>,
): { itemId: string; price: number }[] {
  // 省略参数用真实价表；显式传 null/undefined 是「坏输入」→ 空。默认参数会把
  // 显式 undefined 也当成省略，所以用 arguments.length 区分。
  const table: Record<string, number> | undefined = arguments.length === 0 ? STOCK : stock
  if (!table || typeof table !== 'object') return []
  const rows: { itemId: string; price: number }[] = []
  for (const id of Object.keys(table)) {
    const price = table[id]
    if (!Number.isFinite(price)) continue
    rows.push({ itemId: id, price })
  }
  rows.sort((a, b) => b.price - a.price)
  return rows
}

/**
 * 背包里的东西全卖给货郎能换多少，按种类拆分 + 总计。
 *
 * 与 npc.ts 的 liquidationValue 同一张 BUYBACK 表、同一口径（只算货郎收的，
 * 件数非正整数跳过）；多一个按 ItemKind 的分组，让背包页能说「材料值多少、
 * 装备值多少」。坏槽位 / 原型链键 / 不收的（货币、造物）都算 0。
 */
export function liquidationBreakdown(
  inventory: readonly { itemId: ItemId; count: number }[],
): { currency: number; consumable: number; material: number; equip: number; total: number } {
  const out = { currency: 0, consumable: 0, material: 0, equip: 0, total: 0 }
  if (!Array.isArray(inventory)) return out
  for (const s of inventory) {
    if (!s || typeof s.itemId !== 'string') continue
    const id = s.itemId as ItemId
    if (!Number.isSafeInteger(s.count) || s.count <= 0) continue
    if (!Object.prototype.hasOwnProperty.call(BUYBACK, id)) continue
    const price = BUYBACK[id]
    if (price === undefined || !Number.isFinite(price)) continue
    if (!Object.prototype.hasOwnProperty.call(ITEMS, id)) continue
    const value = price * s.count
    out[ITEMS[id].kind] += value
    out.total += value
  }
  return out
}

/**
 * 打死一只怪**期望掉多少五铢**：只看掉落表里 wuzhu 那一项，chance × 区间中点。
 *
 * 让「打这只怪能赚多少钱」变成一个能读的数（配合 mobYieldText）。
 * 怪物数值官方缺考据，这里纯从既有掉落表算，不引入新数值。
 * 认不出 / 原型键 / 非字符串返回 0。
 */
export function mobYield(type: MobType): number {
  if (typeof type !== 'string' || !Object.prototype.hasOwnProperty.call(MOBS, type)) return 0
  const cfg = MOBS[type]
  if (!cfg || !Array.isArray(cfg.drops)) return 0
  for (const d of cfg.drops) {
    if (!d || d.itemId !== 'wuzhu') continue
    const chance = Number.isFinite(d.chance) ? d.chance : 0
    const min = Number.isFinite(d.min) ? (d.min as number) : 0
    const max = Number.isFinite(d.max) ? (d.max as number) : min
    return chance * ((min + max) / 2)
  }
  return 0
}
