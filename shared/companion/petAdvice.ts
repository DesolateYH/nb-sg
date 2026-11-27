/**
 * 宠物出战读数：未知宠物返回 null 属性，合法宠物给该等级属性与进化阶段。
 */
import { petAttrsAtLevel, petEvolutionOf, petOf } from '../pet'

export function petAdvice(id: unknown, level: unknown): { attrs: ReturnType<typeof petAttrsAtLevel> | null; stage: number } {
  if (!petOf(id)) return { attrs: null, stage: 0 }
  const lv = typeof level === 'number' && Number.isFinite(level) ? level : 1
  return { attrs: petAttrsAtLevel(id, lv), stage: petEvolutionOf(id, lv).stage }
}
