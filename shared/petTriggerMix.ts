/**
 * 宠物已解锁技能按触发时机的分布：攻击时、定时、受击时各几招，附一行文案。
 *
 * 计数来自 shared/pet.ts 的 petSkillsOf，触发时机分类与 petTriggerLabel 同源（PetSkillTrigger）。
 * 未解锁或未知 id 时三类全为 0，仍返回完整对象，调用方不必判空。
 * 计划调用方：宠物详情面板的技能概览行（尚未接线）。纯函数，不进协议、不进存档。
 */
import { petSkillsOf } from './pet'

export interface PetTriggerMix {
  readonly attack: number
  readonly periodic: number
  readonly hurt: number
  readonly text: string
}

export function petTriggerMix(id: unknown, stage: unknown): PetTriggerMix {
  let attack = 0
  let periodic = 0
  let hurt = 0
  for (const s of petSkillsOf(id, stage as number)) {
    if (s.trigger === 'attack') attack += 1
    else if (s.trigger === 'periodic') periodic += 1
    else if (s.trigger === 'hurt') hurt += 1
  }
  return {
    attack,
    periodic,
    hurt,
    text: `攻击时 ${attack} · 定时 ${periodic} · 受击时 ${hurt}`,
  }
}
