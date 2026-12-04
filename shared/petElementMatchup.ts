/**
 * 宠物五行的克制对象读数：某属性克谁、被谁克。
 *
 * 不另写一张克制表，而是用 shared/petElementRelation 的 petElementBonusPct 反推：
 * 攻击方加成为 advantage 的那一方即为克制对象。于是相克链只在一处定义，改链不会两边打架。
 * 冰不在链上，返回 null；未知输入同样 null。
 * 计划调用方：宠物图鉴的「克制 / 被克」行（尚未接线）。纯函数，不进协议、不进存档。
 */
import type { PetElement } from './pet'
import { petElementBonusPct, PET_ELEMENT_BONUS_PCT } from './petElementRelation'

const ELEMENTS: readonly PetElement[] = ['shui', 'mu', 'bing', 'jin', 'huo', 'tu']

/** el 作为攻击方时加成最大的防守方；无则 null */
export function petElementBeats(el: unknown): PetElement | null {
  for (const x of ELEMENTS) {
    if (petElementBonusPct(el, x) === PET_ELEMENT_BONUS_PCT.advantage) return x
  }
  return null
}

/** 哪个属性作为攻击方能克住 el；无则 null */
export function petElementBeatenBy(el: unknown): PetElement | null {
  for (const x of ELEMENTS) {
    if (petElementBonusPct(x, el) === PET_ELEMENT_BONUS_PCT.advantage) return x
  }
  return null
}
