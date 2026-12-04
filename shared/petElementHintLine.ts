/**
 * 五行相克的玩家提示文案：「水克火：伤害 120%」「火被水克：伤害 80%」「冰与火无相克：伤害 100%」。
 *
 * 百分比直接取 petElementRelation 的 petElementBonusPct，文案里的属性名取 petProfile 的
 * PET_ELEMENT_LABEL。任一属性未知（含原型链键）返回空串，不拼出半截句子。
 * **注意**：相克加成尚未接入宠物战斗伤害（见 petElementRelation.ts），本文案在接线前只能用于
 * 图鉴说明，不能在战斗中提示「会多造成伤害」。
 * 计划调用方：宠物图鉴与出战面板的相克提示行（尚未接线）。纯函数，不进协议、不进存档。
 */
import type { PetElement } from './pet'
import { petElementBonusPct, PET_ELEMENT_BONUS_PCT } from './petElementRelation'
import { PET_ELEMENT_LABEL } from './petProfile'

function labelOf(el: unknown): string {
  if (typeof el !== 'string') return ''
  return Object.prototype.hasOwnProperty.call(PET_ELEMENT_LABEL, el)
    ? PET_ELEMENT_LABEL[el as PetElement]
    : ''
}

export function petElementHintLine(attacker: unknown, defender: unknown): string {
  const a = labelOf(attacker)
  const d = labelOf(defender)
  if (!a || !d) return ''
  const pct = petElementBonusPct(attacker, defender)
  if (pct === PET_ELEMENT_BONUS_PCT.advantage) return `${a}克${d}：伤害 ${pct}%`
  if (pct === PET_ELEMENT_BONUS_PCT.disadvantage) return `${a}被${d}克：伤害 ${pct}%`
  return `${a}与${d}无相克：伤害 ${pct}%`
}
