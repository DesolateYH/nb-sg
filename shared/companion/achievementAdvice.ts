/**
 * 成就进度读数：复用 achievement 的达成口径，坏输入按最低档。
 */
import { achieveCount, type AchieveInput } from '../achievement'

export function achievementAdvice(input: unknown): { got: number; all: number; text: string } {
  const v = input && typeof input === 'object' ? input as AchieveInput : {} as AchieveInput
  const c = achieveCount(v)
  return { ...c, text: `成就 ${c.got}/${c.all}` }
}
