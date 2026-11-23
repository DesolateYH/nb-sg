/**
 * 残血狂暴（demo 自创）。
 *
 * 自身血量越低、输出越高，给近战一个绝境翻盘的窗口。
 * 与「斩杀」（看目标血量）和「背击」（看站位）是两个正交维度。
 * 官方没有这类规则，倍率与阈值全是 demo 自创。
 *
 * 纯数据、不进协议：读施法者自己的 hp/maxHp。
 */

/** 血量 ≤20% 时满额加成 1.25 倍（demo 自创） */
export const BERSERK_CAP = 1.25
/** 血量 >60% 时无加成（demo 自创） */
export const BERSERK_START = 0.6
/** 满额阈值 20%（demo 自创） */
export const BERSERK_FULL_AT = 0.2

/** 当前狂暴倍率 1~1.25。脏血量按满血（无加成）处理 */
export function berserkMultiplier(hp: number, maxHp: number): number {
  if (!Number.isFinite(hp) || !Number.isFinite(maxHp) || maxHp <= 0 || hp < 0) return 1
  const ratio = Math.min(1, hp / maxHp)
  if (ratio >= BERSERK_START) return 1
  if (ratio <= BERSERK_FULL_AT) return BERSERK_CAP
  const t = (BERSERK_START - ratio) / (BERSERK_START - BERSERK_FULL_AT)
  const mul = 1 + t * (BERSERK_CAP - 1)
  return Number.isFinite(mul) ? Math.min(BERSERK_CAP, Math.max(1, mul)) : 1
}

/** 狂暴后的伤害。脏伤害归零 */
export function berserkDamage(damage: number, hp: number, maxHp: number): number {
  if (!Number.isFinite(damage) || damage <= 0) return 0
  const out = Math.round(damage * berserkMultiplier(hp, maxHp))
  return Number.isFinite(out) && out > 0 ? out : 0
}
