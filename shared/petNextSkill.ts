/**
 * 下一阶段将解锁的宠物技能：只列出「进入下一阶段时新多出来」的那几招。
 *
 * 直接用 petSkillsOf 两次求值再取差，不另存解锁表，与技能池的既有顺序一致。
 * 阶段非有限或负数按 0；已解锁到池子末尾时返回 null。纯函数，不进协议、不进存档。
 * 计划调用方：宠物面板形态区的「下一阶段解锁」一行（尚未接线）。
 */
import { petSkillsOf } from './pet'
import type { PetSkill } from './pet'

export interface PetNextSkill {
  /** 将要进入的阶段 */
  readonly stage: number
  readonly skills: readonly PetSkill[]
}

export function petNextSkill(id: unknown, stage: unknown): PetNextSkill | null {
  const cur = typeof stage === 'number' && Number.isFinite(stage) ? Math.max(0, Math.floor(stage)) : 0
  const now = petSkillsOf(id, cur)
  const later = petSkillsOf(id, cur + 1)
  if (later.length <= now.length) return null
  return { stage: cur + 1, skills: later.slice(now.length) }
}
