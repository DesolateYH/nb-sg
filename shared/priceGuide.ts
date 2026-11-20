/**
 * 物价指引：把货郎的买卖价表（shared/npc.ts）读成人能用的判断。
 *
 * 全部是纯函数，两端都能调；不进协议、不进存档。
 * ⚠ 本模块所有价格都来自 demo 自创的价目表，官方考据文档没有物价数据。
 */
import { BUYBACK, STOCK } from './npc'
import type { ItemId } from './types'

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
