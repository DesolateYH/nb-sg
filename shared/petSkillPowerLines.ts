/**
 * 宠物已解锁技能的伤害倍率行，如「鲲跃：1.6 倍普攻」。倍率原样显示，不做取整。
 *
 * 倍率来自 shared/pet.ts 的 PET_SKILLS（相对宠物普攻，demo 自创）；技能池按阶段解锁，
 * 由 petSkillsOf 决定。未知 id 或未解锁返回空数组。
 * 计划调用方：宠物详情面板的技能数值行，与 petSkillTriggerLines 并列（尚未接线）。纯函数。
 */
import { petSkillsOf } from './pet'

export function petSkillPowerLines(id: unknown, stage: unknown): string[] {
  return petSkillsOf(id, stage as number).map((s) => `${s.name}：${s.mult} 倍普攻`)
}
