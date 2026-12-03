/**
 * 宠物五行相克：水克火、火克金、金克木、木克土、土克水，冰不参与。
 *
 * 加成以整数百分比返回（120 / 80 / 100），避免浮点误差进入伤害结算。
 * **相克链与 120% / 80% 全部是 demo 自创**——官方资料没有宠物五行相克。
 * 本模块只给出关系，尚未接入宠物战斗；纯函数，不进协议、不进存档。
 * 计划调用方：宠物战斗伤害的属性修正（尚未接线，需先定稿数值）。
 */
import type { PetElement } from './pet'

/** 相克加成的整数百分比。demo 自创 */
export const PET_ELEMENT_BONUS_PCT = Object.freeze({
  advantage: 120,
  disadvantage: 80,
  neutral: 100,
})

const ELEMENTS: readonly PetElement[] = ['shui', 'mu', 'bing', 'jin', 'huo', 'tu']

/** 攻击属性 → 它所克的属性。冰不在链上 */
const BEATS: Readonly<Partial<Record<PetElement, PetElement>>> = Object.freeze({
  shui: 'huo',
  huo: 'jin',
  jin: 'mu',
  mu: 'tu',
  tu: 'shui',
})

function isElement(v: unknown): v is PetElement {
  return typeof v === 'string' && (ELEMENTS as readonly string[]).includes(v)
}

/**
 * 攻击方属性对防守方属性的加成百分比。
 * 任一方未知、为冰或同属性相遇，都返回 100。
 */
export function petElementBonusPct(attacker: unknown, defender: unknown): number {
  if (!isElement(attacker) || !isElement(defender)) return PET_ELEMENT_BONUS_PCT.neutral
  if (BEATS[attacker] === defender) return PET_ELEMENT_BONUS_PCT.advantage
  if (BEATS[defender] === attacker) return PET_ELEMENT_BONUS_PCT.disadvantage
  return PET_ELEMENT_BONUS_PCT.neutral
}
