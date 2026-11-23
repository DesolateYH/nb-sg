/**
 * 蓄气伤害加成（demo 自创）。
 *
 * 阴阳士每条招式都要蓄气（reference §3.6），但蓄气在 demo 里只有代价
 *（原地不动、被打断）没有收益。这里给一份按蓄气时长递增的伤害倍率，
 * 让「忍住蓄满」有回报。官方从不公布倍率，数值全部 demo 自创。
 *
 * 纯数据、不进协议。
 */

/** 每多蓄气 1 秒 +0.5 倍伤害（demo 自创） */
export const CAST_BONUS_PER_SECOND = 0.5
/** 倍率上限 3（demo 自创） */
export const CAST_BONUS_CAP = 3

/** 蓄气倍率：1 + 秒数×0.5，封顶 3。非法秒数按 0 处理 */
export function castDamageMultiplier(castTime: number): number {
  const t = Number.isFinite(castTime) && castTime > 0 ? castTime : 0
  const mul = 1 + t * CAST_BONUS_PER_SECOND
  return Number.isFinite(mul) ? Math.min(CAST_BONUS_CAP, Math.max(1, mul)) : 1
}

/** 蓄气后的伤害。脏伤害归零，脏秒数按无蓄气处理 */
export function castBonusDamage(damage: number, castTime: number): number {
  if (!Number.isFinite(damage) || damage <= 0) return 0
  const out = Math.round(damage * castDamageMultiplier(castTime))
  return Number.isFinite(out) && out > 0 ? out : 0
}
