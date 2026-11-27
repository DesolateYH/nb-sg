/**
 * 师徒资格读数：复用 socialStanding 的门槛文案。
 */
import { mentorTier } from '../socialStanding'

export function mentorAdvice(level: unknown): { tier: string; canTeach: boolean } {
  const lv = typeof level === 'number' && Number.isFinite(level) ? level : 0
  const tier = mentorTier(lv)
  return { tier, canTeach: tier === '可拜师收徒' }
}
