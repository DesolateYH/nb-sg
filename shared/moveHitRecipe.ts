/**
 * 单招一次命中的伤害构成（纯派生）。
 *
 * 把招式自身的数据（dmgMul、蓄气秒数）接到 shared/damageRecipe.ts 上：
 * 调用方只需给出基础伤害与当前连击数，招式倍率与蓄气由招式本身提供。
 * 非伤害招式（治疗、增益）没有命中构成，返回空步骤与 0。
 */
import type { MoveDef } from './classes'
import { damageRecipeOf, type DamageRecipe } from './damageRecipe'
import { moveRoleOf } from './moveProfile'

/** 招式一次命中的分步伤害。基础伤害由调用方给出，倍率与蓄气取自招式 */
export function moveHitRecipe(m: MoveDef, power: number, comboCount: number): DamageRecipe {
  const none: DamageRecipe = { steps: [], total: 0 }
  if (moveRoleOf(m.spec) !== '伤害') return none
  const mul = (m.spec as { dmgMul?: unknown }).dmgMul
  if (typeof mul !== 'number') return none
  return damageRecipeOf({ base: power, mul, castTime: m.castTime, comboCount })
}
