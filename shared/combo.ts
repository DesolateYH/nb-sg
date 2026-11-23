/**
 * 连招。
 *
 * QQ三国 官方技能表里没有「连击槽」，但游侠的追魂风箭叠层、射程内的换招
 * 追击（旋风箭→追风逐电）与 ARPG 通用的连招手感都指向同一件事：
 * 玩家在短窗口内换招应该比站着重复按一个键更强。本文件是 **demo 自创**
 * 的连招层，所有数值都是自创，不假称官方还原。
 *
 * 纯数据、不进协议：combo 状态由调用方（客户端预测 + 服务端结算各自持有）
 * 维护，本文件只做推进与加成派生。
 */

/** 连招窗口 3 秒（demo 自创） */
export const COMBO_WINDOW_S = 3
/** 最大连击数 5（demo 自创） */
export const COMBO_MAX = 5
/** 每多一连 +5% 伤害（demo 自创） */
export const COMBO_BONUS_PER_HIT = 0.05

export interface ComboState {
  /** 当前连击数，0 = 还没起手 */
  count: number
  /** 上一招的时间戳（秒） */
  lastAt: number
  /** 上一招的槽位，-1 = 普攻 */
  lastSlot: number
}

export function emptyCombo(): ComboState {
  return { count: 0, lastAt: 0, lastSlot: -1 }
}

/**
 * 一次出招后的连招状态。窗口内**换招**才递增；同一招重复按不刷连击，
 * 否则站桩平A也能叠满。超窗或脏状态一律从 1 连重新起手。
 */
export function advanceCombo(state: ComboState, now: number, slot: number): ComboState {
  const t = Number.isFinite(now) ? now : 0
  const s = Number.isInteger(slot) ? slot : -1
  const cur = state && Number.isFinite(state.count) && state.count > 0
    ? state : emptyCombo()
  const within = Number.isFinite(cur.lastAt) && t - cur.lastAt <= COMBO_WINDOW_S
    && t >= cur.lastAt
  if (cur.count > 0 && within && s === cur.lastSlot) {
    // 站桩重按同一招不算新的一环，但也不该把已有的连击打断
    return { count: cur.count, lastAt: t, lastSlot: s }
  }
  const count = within ? Math.min(COMBO_MAX, cur.count + 1) : 1
  return { count, lastAt: t, lastSlot: s }
}

/** 连击伤害倍率。0/1 连都是原伤害，5 连封顶 +20% */
export function comboBonus(count: number): number {
  const n = Number.isFinite(count) ? Math.max(0, Math.floor(count)) : 0
  const capped = Math.min(COMBO_MAX, n)
  return 1 + Math.max(0, capped - 1) * COMBO_BONUS_PER_HIT
}

/** 把连招加成作用到一次伤害上。非法伤害归零，不让 NaN 进血量 */
export function comboDamage(damage: number, state: ComboState): number {
  const d = Number.isFinite(damage) && damage > 0 ? damage : 0
  const mul = comboBonus(state && state.count)
  const result = d * mul
  return Number.isFinite(result) ? Math.round(result) : 0
}
