/**
 * 技能节奏：普攻间隔 + 已学主动技能的冷却，循环取最大值。复用 classes。
 */
import { attackCdFor, skillsOf, isClassId } from '../classes'

export interface CadenceSkill { name: string; cd: number }
export interface SkillCadence { basicCd: number; skills: CadenceSkill[]; cycle: number }

/** 未知职业退全空；坏等级按 1 级 */
export function skillCadence(cls: unknown, level: unknown): SkillCadence {
  if (!isClassId(cls)) return { basicCd: 0, skills: [], cycle: 0 }
  const lv = Number.isFinite(level as number) ? (level as number) : 1
  const basicCd = attackCdFor(cls, lv)
  const skills = skillsOf(cls, lv).filter((m) => m.cd > 0).map((m) => ({ name: m.name, cd: m.cd }))
  const cycle = Math.max(0, basicCd, ...skills.map((s) => s.cd))
  return { basicCd, skills, cycle: Number.isFinite(cycle) ? cycle : 0 }
}
