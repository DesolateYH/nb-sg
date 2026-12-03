/**
 * 伤害构成（纯派生，玩家可读）。
 *
 * 把一次招式伤害拆成几步说给玩家看：基础 × 招式倍率，再按蓄气、连击逐步相乘，
 * 每步取整一次，并写出每一步用到的因子。步骤的倍率与取整都复用
 * shared/castBonus.ts 与 shared/combo.ts 的函数，不另写一份公式。
 *
 * 这里的顺序（倍率 → 蓄气 → 连击）是本文件的说明口径，只用于技能页解释，
 * 不代表服务端结算的逐步顺序；服务端结算仍以 server/combatResolve.ts 为准。
 */
import { castBonusDamage, castDamageMultiplier } from './castBonus'
import { COMBO_MAX, comboBonus, comboDamage } from './combo'

export interface DamageRecipe {
  /** 每一步一行，如「蓄气 0.6 秒 × 1.3 = 143」 */
  steps: string[]
  /** 最终伤害（已取整）。非法输入时为 0 且没有步骤 */
  total: number
}

export interface DamageRecipeInput {
  base: number
  mul: number
  castTime: number
  comboCount: number
}

const f2 = (v: number): string => String(Number(v.toFixed(2)))

/** 一次伤害的分步构成。基础伤害或倍率非法时整体归零 */
export function damageRecipeOf(input: DamageRecipeInput): DamageRecipe {
  const { base, mul, castTime } = input
  if (!Number.isFinite(base) || base <= 0 || !Number.isFinite(mul) || mul <= 0) {
    return { steps: [], total: 0 }
  }
  const n = Number.isFinite(input.comboCount) ? Math.min(COMBO_MAX, Math.floor(input.comboCount)) : 0
  const steps: string[] = []
  let dmg = Math.round(base * mul)
  steps.push(`基础 ${base} × 招式 ${f2(mul)} = ${dmg}`)
  if (castTime > 0) {
    dmg = castBonusDamage(dmg, castTime)
    steps.push(`蓄气 ${f2(castTime)} 秒 × ${f2(castDamageMultiplier(castTime))} = ${dmg}`)
  }
  if (n > 1) {
    dmg = comboDamage(dmg, { count: n, lastAt: 0, lastSlot: -1 })
    steps.push(`连击 ${n} 连 × ${f2(comboBonus(n))} = ${dmg}`)
  }
  return { steps, total: dmg }
}
