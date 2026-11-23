/**
 * 背击（demo 自创）。
 *
 * 俯视角 ARPG 的常见深度层：绕到目标背后再出手更疼，鼓励走位而不是站桩。
 * 官方招式表里没有「背击」字段，全部数值与规则都是 demo 自创。
 *
 * 纯数据、不进协议：位置与朝向由调用方给出，本文件只做几何与缩放。
 */

/** 背击伤害加成 25%（demo 自创） */
export const BACKSTAB_BONUS = 0.25

/**
 * 攻击者是否站在目标背后。目标朝向向量 (cos f, sin f)，
 * 从目标指向攻击者的向量与之点积为负即在背后。
 * 所有坐标/朝向必须是有限数，否则返回 false 而不是猜一个方向。
 */
export function isBehind(
  ax: number, ay: number, tx: number, ty: number, facing: number,
): boolean {
  if (![ax, ay, tx, ty, facing].every(Number.isFinite)) return false
  const dx = ax - tx
  const dy = ay - ty
  const dot = dx * Math.cos(facing) + dy * Math.sin(facing)
  return dot < 0
}

/** 背击伤害：背后攻击 ×(1+加成)，否则原伤害向下取整。脏输入归零 */
export function backstabDamage(damage: number, behind: boolean): number {
  if (!Number.isFinite(damage) || damage <= 0) return 0
  const v = behind ? damage * (1 + BACKSTAB_BONUS) : damage
  const out = Math.floor(v)
  return Number.isFinite(out) && out > 0 ? out : 0
}
