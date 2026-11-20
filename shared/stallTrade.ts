/**
 * 摆摊定价与摊位费（纯数据）。
 *
 * 纯函数，两端都能调；不进协议、不进存档。
 * ⚠ 所有费用与倍率都是 demo 自创：官方考据文档没有摆摊系统数据。
 * 价格锚点复用现有货郎价表 shared/npc.ts（STOCK / BUYBACK），不引入第二套物价。
 */
import { BUYBACK, STOCK } from './npc'
import type { ItemId } from './types'

export const STALL_BASE_FEE = 20
export const STALL_FEE_PER_SLOT = 3
export const STALL_FEE_PER_10MIN = 5
export const STALL_MAX_SLOTS = 12
export const STALL_MAX_MIN = 120
/** 建议摆摊价 = 货郎回收价 × 1.3（用整数 13/10 算，避免浮点误差） */
export const STALL_ASK_NUM = 13
export const STALL_ASK_DEN = 10

/** 把输入夹到 [1, max] 的整数；非法值退到 1。 */
function clampSlotsOrMin(raw: number, max: number): number {
  if (typeof raw !== 'number' || !Number.isSafeInteger(raw)) return 1
  return Math.min(max, Math.max(1, raw))
}

/**
 * 摊位费 = 基础 20 + 每格 3 + 每满 10 分钟 5。
 * 格数/时长越界会被夹进合法区间，避免出现「免费摊位」或「天价摊位」。
 */
export function stallFee(slots: number, durationMin: number): number {
  const s = clampSlotsOrMin(slots, STALL_MAX_SLOTS)
  const d = clampSlotsOrMin(durationMin, STALL_MAX_MIN)
  return STALL_BASE_FEE + STALL_FEE_PER_SLOT * s + STALL_FEE_PER_10MIN * Math.floor(d / 10)
}

/**
 * 建议摆摊价：比货郎回收价高 3 成（玩家卖玩家比卖 NPC 划算），
 * 但货郎也卖的东西必须低于货郎售价（买家才愿意来摊位）。
 * 货郎不收 / 原型链键 / 非字符串 / 坏价格一律 null。
 */
export function suggestAsk(id: ItemId): number | null {
  if (typeof id !== 'string') return null
  if (!Object.prototype.hasOwnProperty.call(BUYBACK, id)) return null
  const buy = BUYBACK[id]
  if (buy === undefined || !Number.isSafeInteger(buy) || buy <= 0) return null
  let ask = Math.floor((buy * STALL_ASK_NUM) / STALL_ASK_DEN)
  if (Object.prototype.hasOwnProperty.call(STOCK, id)) {
    const sell = STOCK[id]
    if (sell !== undefined && Number.isSafeInteger(sell) && sell > 1) {
      ask = Math.min(ask, sell - 1)
    }
  }
  return ask >= 1 ? ask : null
}

/** 压过当前最低要价的最小合法价；当前价 <= 1 或非法时无法再压。 */
export function minUndercut(currentBest: number): number | null {
  if (typeof currentBest !== 'number' || !Number.isSafeInteger(currentBest) || currentBest <= 1) {
    return null
  }
  return currentBest - 1
}

/** 我的要价是否真的比当前最低价低（低价优先成交）。 */
export function isBetterAsk(myAsk: number, currentBest: number): boolean {
  if (typeof myAsk !== 'number' || !Number.isSafeInteger(myAsk) || myAsk < 1) return false
  if (typeof currentBest !== 'number' || !Number.isSafeInteger(currentBest) || currentBest < 1) return false
  return myAsk < currentBest
}
