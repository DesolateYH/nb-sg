/**
 * 护盾破裂（demo 自创）。
 *
 * 唤灵的真言灵障有可吸收的唤灵之盾（reference §3）。盾被打碎那一刻
 * 向周围炸开一份伤害，让「破盾」成为一个有反馈的节点，而不只是数字归零。
 * 比例与上限都是 demo 自创。
 *
 * 纯数据、不进协议：调用方传入受击前后的盾量，本文件算爆发伤害。
 */

/** 爆发比例：被打破盾量的 50%（demo 自创） */
export const SHIELD_BURST_RATIO = 0.5
/** 单次爆发上限 40 点（demo 自创） */
export const SHIELD_BURST_CAP = 40

/**
 * 护盾破裂的爆发伤害。只有盾量真的从正值降到 0（或更低）才算破裂；
 * 未破、脏读数、负盾量一律 0。向下取整并封顶。
 */
export function shieldBurstDamage(before: number, after: number): number {
  if (!Number.isFinite(before) || !Number.isFinite(after)) return 0
  // 必须是「耗尽」：盾还剩一点就不算破裂，不能每次受击都炸一下
  if (before <= 0 || after > 0 || after < 0 || after >= before) return 0
  const broken = before - after
  const out = Math.min(SHIELD_BURST_CAP, Math.floor(broken * SHIELD_BURST_RATIO))
  return Number.isFinite(out) && out > 0 ? out : 0
}
