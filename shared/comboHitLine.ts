/**
 * 第 N 连命中的伤害说明（纯派生）。
 *
 * 把 shared/combo.ts 的连击加成作用到基础伤害上，写成一行，让玩家看到
 * 「连到第几下、多了多少」。伤害用 comboDamage 算，加成比例用 comboBonus，
 * 与结算口径一致。连数超过封顶时按封顶算。基础伤害非法时返回空串。
 */
import { COMBO_MAX, comboBonus, comboDamage } from './combo'

const pct = (mul: number): number => Math.round((mul - 1) * 100)

/** 第 count 连命中的说明。第 1 连或没有加成时只写结果 */
export function comboHitLine(count: number, base: number): string {
  if (!Number.isFinite(base) || base <= 0) return ''
  const n = Number.isFinite(count) ? Math.min(COMBO_MAX, Math.max(1, Math.floor(count))) : 1
  const dmg = comboDamage(base, { count: n, lastAt: 0, lastSlot: -1 })
  if (n === 1) return `第 1 连命中：伤害 ${dmg}（无加成）`
  return `第 ${n} 连命中：基础 ${base} → 伤害 ${dmg}（+${pct(comboBonus(n))}%）`
}
