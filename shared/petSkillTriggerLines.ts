/**
 * 宠物已解锁技能的触发时机读数：每个技能一行「名称：何时触发，冷却 N 秒」。
 *
 * 技能池与冷却全部来自 shared/pet.ts 的 petSkillsOf / PET_SKILLS（demo 自创），
 * 本模块只做文案拼装，不改数值。未知 id、非正或非有限阶段返回空数组。
 * 计划调用方：宠物详情面板的技能列表（尚未接线）。纯函数，不进协议、不进存档。
 */
import { petSkillsOf } from './pet'
import type { PetSkillTrigger } from './pet'

/** 触发时机的中文短语。demo 自创措辞 */
const TRIGGER_LABEL: Readonly<Record<PetSkillTrigger, string>> = Object.freeze({
  attack: '攻击时',
  periodic: '定时',
  hurt: '受击时',
})

/** 触发时机 → 短语；未知值（含原型链键）返回空串 */
export function petTriggerLabel(trigger: unknown): string {
  if (typeof trigger !== 'string') return ''
  return Object.prototype.hasOwnProperty.call(TRIGGER_LABEL, trigger)
    ? TRIGGER_LABEL[trigger as PetSkillTrigger]
    : ''
}

export function petSkillTriggerLines(id: unknown, stage: unknown): string[] {
  const skills = petSkillsOf(id, stage as number)
  return skills.map((s) => `${s.name}：${petTriggerLabel(s.trigger)}触发，冷却 ${s.cd} 秒`)
}
