/**
 * 宠物出战卡：把定位（petCombatRole）、血量建议（petCombatReadiness）与技能进度
 * （petSkillPoolProgress）合成一张卡——标题一行，正文两行。
 *
 * 标题为「昵称 · 物种 · 定位」，昵称为空时省略；正文第一行是血量建议，第二行是技能进度。
 * 未知 id 返回 null。各子读数各自守门，这里只拼装，不重算数值。
 * 计划调用方：出战选择面板的单只宠物卡（尚未接线）。纯函数，不进协议、不进存档。
 */
import { petEvolutionOf, petOf } from './pet'
import type { PetInstance } from './pet'
import { petCombatRole } from './petCombatRole'
import { petCombatReadiness } from './petCombatReadiness'
import { petSkillPoolProgress } from './petSkillPoolProgress'

export interface PetFieldCard {
  readonly title: string
  readonly lines: readonly string[]
}

export function petFieldCard(pet: unknown): PetFieldCard | null {
  if (typeof pet !== 'object' || pet === null) return null
  const p = pet as PetInstance
  const species = petOf(p.id)
  if (!species) return null
  const role = petCombatRole(p.id, p.level)
  if (!role) return null
  const nick = typeof p.nick === 'string' ? p.nick : ''
  const head = nick ? `${nick} · ${species.name}` : species.name
  const progress = petSkillPoolProgress(p.id, petEvolutionOf(p.id, p.level).stage)
  return {
    title: `${head} · ${role.label}`,
    lines: [petCombatReadiness(p).text, progress?.text ?? ''],
  }
}
