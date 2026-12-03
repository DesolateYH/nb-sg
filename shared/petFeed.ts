/**
 * 宠物喂养：饱腹度与亲密度的增减。
 *
 * **全部数值都是 demo 自创**——官方资料没有宠物喂养机制。
 * 纯函数，不进协议、不进存档；饱腹与食物表两端各算各的，同输入同输出。
 * 计划调用方：客户端宠物面板的「喂食」按钮（尚未接线）。
 */

/** 饱腹上限。demo 自创 */
export const PET_HUNGER_MAX = 100
/** 饱腹达到此值即拒绝再喂。demo 自创 */
export const PET_FULL_AT = 90

export interface PetFood {
  readonly id: string
  readonly name: string
  /** 一次喂食回复的饱腹。demo 自创 */
  readonly fill: number
  /** 一次喂食增加的亲密度。demo 自创 */
  readonly affection: number
}

/** 宠物食物表。demo 自创：官方没有宠物食物资料 */
export const PET_FOODS: Readonly<Record<string, PetFood>> = Object.freeze({
  lingcao: Object.freeze({ id: 'lingcao', name: '灵草', fill: 20, affection: 2 }),
  mitang: Object.freeze({ id: 'mitang', name: '蜜糖', fill: 10, affection: 5 }),
  roujian: Object.freeze({ id: 'roujian', name: '肉脯', fill: 35, affection: 1 }),
})

export interface PetFeedResult {
  readonly ok: boolean
  /** 喂食后的饱腹（拒绝时为夹过的原值） */
  readonly hunger: number
  /** 本次获得的亲密度，拒绝时为 0 */
  readonly affectionGain: number
}

function clampHunger(v: unknown): number {
  // 非有限值按空腹处理，不把 NaN 带进后续计算
  if (typeof v !== 'number' || !Number.isFinite(v)) return 0
  return Math.max(0, Math.min(PET_HUNGER_MAX, v))
}

function foodOf(id: unknown): PetFood | null {
  return typeof id === 'string' && Object.prototype.hasOwnProperty.call(PET_FOODS, id)
    ? PET_FOODS[id]
    : null
}

/**
 * 喂一口食物。未知食物或已经饱到 PET_FULL_AT 以上时拒绝，状态原样返回。
 * 回复后的饱腹封顶在 PET_HUNGER_MAX。
 */
export function petFeed(hunger: unknown, foodId: unknown): PetFeedResult {
  const cur = clampHunger(hunger)
  const food = foodOf(foodId)
  if (!food || cur >= PET_FULL_AT) return { ok: false, hunger: cur, affectionGain: 0 }
  return {
    ok: true,
    hunger: Math.min(PET_HUNGER_MAX, cur + food.fill),
    affectionGain: food.affection,
  }
}
