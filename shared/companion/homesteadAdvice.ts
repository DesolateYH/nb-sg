/**
 * 家园成就读数：复用 homesteadAchieveCount，坏拜访数按 0。
 */
import { homesteadAchieveCount } from '../homestead/summary'

export function homesteadAdvice(visits: unknown): { got: number; all: number; text: string } {
  const v = typeof visits === 'number' && Number.isFinite(visits) && visits > 0 ? Math.floor(visits) : 0
  const c = homesteadAchieveCount(null, { visits: v })
  return { ...c, text: `家园成就 ${c.got}/${c.all}` }
}
