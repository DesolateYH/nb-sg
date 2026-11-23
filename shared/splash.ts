/**
 * 溅射。
 *
 * demo 自创：一次命中除了主目标，还会波及周边敌人造成一部分伤害。
 * 官方有不少「多目标」招式（剑荡八荒、剑无虚发等），但没有公布溅射比例，
 * 所以这里只提供挑目标与缩放的纯数据层，比例由招式自己传。
 *
 * 复用 shared/combat.ts 的圆形判定，不另写一套几何。
 */

import { circlesOverlap } from './combat'

export interface SplashTarget {
  id: string
  x: number
  y: number
  r: number
  dead: boolean
}

/**
 * 主目标周围 radius 内的其他敌人（排除主目标自己与死的/脏的）。
 * 用与命中判定相同的圆形相交，边界贴边规则也一致。
 */
export function splashTargets(
  primary: SplashTarget, cands: readonly SplashTarget[], radius: number,
): SplashTarget[] {
  if (!primary || !Number.isFinite(primary.x) || !Number.isFinite(primary.y)
    || !Number.isFinite(primary.r) || primary.r < 0
    || !Number.isFinite(radius) || radius < 0
    || !Array.isArray(cands)) return []
  return cands.filter((c) => {
    if (!c || typeof c !== 'object' || c.dead || typeof c.id !== 'string'
      || c.id === primary.id) return false
    if (!Number.isFinite(c.x) || !Number.isFinite(c.y)
      || !Number.isFinite(c.r) || c.r < 0) return false
    return circlesOverlap(primary.x, primary.y, radius, c.x, c.y, c.r)
  })
}

/** 溅射伤害 = 主伤害 × 比例，比例夹在 0~1，向下取整。脏输入归零 */
export function splashDamage(damage: number, ratio: number): number {
  if (!Number.isFinite(damage) || damage <= 0) return 0
  if (!Number.isFinite(ratio)) return 0
  const r = Math.min(1, Math.max(0, ratio))
  const out = Math.floor(damage * r)
  return Number.isFinite(out) && out > 0 ? out : 0
}
