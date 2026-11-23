/**
 * 斩杀（demo 自创）。
 *
 * 目标残血时的一击处决/追伤，是 ARPG 常见的收尾手感。官方有「对低生命目标
 * 伤害提升」（游侠 80 星火长羽）但没有公布阈值或斩杀公式，
 * 下面的阈值与加成都是 demo 自创。
 *
 * 纯数据、不进协议。
 */

/** 默认斩杀阈值：生命 ≤25%（demo 自创） */
export const EXECUTE_THRESHOLD = 0.25
/** 斩杀追伤比例：缺失生命的 30%（demo 自创） */
export const EXECUTE_BONUS_RATIO = 0.3

/** 目标是否处于可斩杀的残血状态。脏读数返回 false */
export function isExecutable(
  hp: number, maxHp: number, threshold = EXECUTE_THRESHOLD,
): boolean {
  if (!Number.isFinite(hp) || !Number.isFinite(maxHp) || maxHp <= 0 || hp < 0) return false
  if (!Number.isFinite(threshold)) return false
  return hp / maxHp <= Math.max(0, threshold)
}

/**
 * 一次攻击的处决伤害。可斩时按缺失生命追加伤害，但总伤害不超过目标最大生命
 *（斩杀不是无限追伤）；不可斩时逐位返回原伤害。脏输入归零。
 */
export function executeDamage(base: number, hp: number, maxHp: number): number {
  if (!Number.isFinite(base) || base < 0) return 0
  const dmg = Math.floor(base)
  if (!isExecutable(hp, maxHp)) return dmg
  const bonus = Math.floor((maxHp - hp) * EXECUTE_BONUS_RATIO)
  // 封顶取 max(目标血量, 基础伤害×2)：残血小怪不该因为「斩杀」把伤害数字
  // 夹回基础值（那就看不出斩杀生效了），但也不能无限追伤
  const total = Math.min(Math.max(maxHp, dmg * 2), dmg + bonus)
  return Number.isFinite(total) && total > 0 ? total : 0
}
