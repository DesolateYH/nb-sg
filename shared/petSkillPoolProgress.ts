/**
 * 宠物技能池的解锁进度：当前阶段已解锁几招、池里共几招。
 *
 * 总数取 petSkillsOf(id, 极大阶段) 的长度，即整张技能池，不另存常量，
 * 池子改了这里自动跟。阶段非有限或不为正时视为 0 招已解锁。未知 id 返回 null。
 * 计划调用方：宠物详情面板的技能进度行（尚未接线）。纯函数，不进协议、不进存档。
 */
import { petSkillsOf } from './pet'

/** 足够大的阶段，保证 petSkillsOf 返回整张池 */
const WHOLE_POOL_STAGE = Number.MAX_SAFE_INTEGER

export interface PetSkillPoolProgress {
  readonly unlocked: number
  readonly total: number
  readonly text: string
}

export function petSkillPoolProgress(id: unknown, stage: number): PetSkillPoolProgress | null {
  const total = petSkillsOf(id, WHOLE_POOL_STAGE).length
  if (total === 0) return null
  const unlocked = petSkillsOf(id, stage).length
  return { unlocked, total, text: `技能 ${unlocked}/${total}` }
}
