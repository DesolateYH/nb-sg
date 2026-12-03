/**
 * 宠物亲密度：上下限、分档与闲置衰减。
 *
 * **全部数值都是 demo 自创**——官方资料没有宠物亲密度机制。
 * 纯函数，不进协议、不进存档；亲密度由喂养（petFeed）等动作累加，
 * 闲置天数由客户端从既有时间戳现算。
 * 计划调用方：宠物面板的亲密度读数与档位文案（尚未接线）。
 */

/** 亲密度上限。demo 自创 */
export const PET_AFFECTION_MAX = 1000
/** 闲置超过这些天数的部分才开始衰减；第一天是宽限。demo 自创 */
const DECAY_GRACE_DAYS = 1
/** 每个超出宽限的闲置日扣的亲密度。demo 自创 */
const DECAY_PER_DAY = 5

/** 亲密度四档，从低到高。demo 自创 */
export const PET_AFFECTION_TIERS: readonly { readonly min: number; readonly name: string }[] =
  Object.freeze([
    Object.freeze({ min: 0, name: '生疏' }),
    Object.freeze({ min: 100, name: '相熟' }),
    Object.freeze({ min: 300, name: '亲近' }),
    Object.freeze({ min: 600, name: '挚爱' }),
  ])

/** 夹到 [0, PET_AFFECTION_MAX]，小数取整；非有限值按 0 处理，不把 NaN 带进后续 */
export function clampAffection(v: unknown): number {
  if (typeof v !== 'number' || !Number.isFinite(v)) return 0
  return Math.max(0, Math.min(PET_AFFECTION_MAX, Math.floor(v)))
}

/** 累加亲密度。负数与非有限增量忽略，只保留夹值后的原值 */
export function addAffection(value: unknown, gain: unknown): number {
  const base = clampAffection(value)
  if (typeof gain !== 'number' || !Number.isFinite(gain) || gain <= 0) return base
  return clampAffection(base + gain)
}

/** 当前亲密度所在的档位。index 从 0 起，与 PET_AFFECTION_TIERS 下标一致 */
export function affectionTierOf(value: unknown): { index: number; name: string } {
  const v = clampAffection(value)
  let index = 0
  for (let i = 0; i < PET_AFFECTION_TIERS.length; i++) {
    if (v >= PET_AFFECTION_TIERS[i].min) index = i
  }
  return { index, name: PET_AFFECTION_TIERS[index].name }
}

/**
 * 闲置衰减。闲置天数不足 1 天、非有限或为负时不扣，只做夹值。
 * 扣减量 = (闲置天数 − 宽限天数) × 每日扣减，结果封顶在 0。
 */
export function affectionDecay(value: unknown, idleDays: unknown): number {
  const base = clampAffection(value)
  if (typeof idleDays !== 'number' || !Number.isFinite(idleDays) || idleDays <= DECAY_GRACE_DAYS) {
    return base
  }
  const overdue = Math.floor(idleDays) - DECAY_GRACE_DAYS
  return Math.max(0, base - overdue * DECAY_PER_DAY)
}
