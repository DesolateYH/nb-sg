import type { ItemId } from '../types'

/**
 * 访客每周纪念礼物（demo 自创）。
 *
 * 来访的好友每周带一样野外采集物作纪念：物品按周序号在四样采集物间轮换，
 * 数量随本周拜访次数增长（每 2 次 +1，封顶 3）。礼物复用既有 ItemId，
 * 能直接进背包，不新增物品枚举。
 *
 * 纯派生：不进协议、不进存档。周序号由调用方传入，两端各算各的。
 */

export const GUEST_GIFT_ITEMS: readonly ItemId[] = ['zhusun', 'lugen', 'canyu', 'chitiekuang']
export const GUEST_GIFT_CAP = 3

const validWeek = (v: unknown): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0

/** 拜访次数：有限正数超过安全整数时钳到 MAX_SAFE_INTEGER（远超封顶，仍按封顶给）；其余非法值当 0 */
function visitsOf(v: unknown): number {
  if (typeof v !== 'number' || !Number.isFinite(v) || v < 0) return 0
  if (v > Number.MAX_SAFE_INTEGER) return Number.MAX_SAFE_INTEGER
  return Number.isSafeInteger(v) ? v : 0
}

export function weeklyGuestGift(visitsThisWeek: number, weekIndex: number): { item: ItemId; count: number } {
  const week = validWeek(weekIndex) ? weekIndex : 0
  const item = GUEST_GIFT_ITEMS[week % GUEST_GIFT_ITEMS.length]
  const visits = visitsOf(visitsThisWeek)
  const count = visits === 0 ? 0 : Math.min(GUEST_GIFT_CAP, Math.floor(visits / 2) + 1)
  return { item, count }
}
