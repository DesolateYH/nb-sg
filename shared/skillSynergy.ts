/**
 * 招式协同提示（demo 自创）。
 *
 * 同一职业内，前一招挂上的异常状态，可能正好是后一招要吃的：追风逐电消耗
 * 追魂风箭层数、风驰箭走按层数吸血、星火长羽对带缚足的目标必定暴击。
 * 这些关系在 shared/classes.ts 的 spec 字段里已经写死，这里只把它们
 * 反推成「先用 A 再用 B」的玩家可读提示。
 *
 * 纯派生、不进协议：只读 MOVES，两端同算同值。调用方是技能页的提示行。
 */
import { MOVES, skillsOf, type MoveDef } from './classes'
import { STATUSES, type StatusId } from './status'
import type { ClassId } from './types'

export type SynergyKind = 'stack' | 'lifesteal' | 'forcedCrit'

export interface SkillSynergy {
  from: string
  to: string
  status: StatusId
  kind: SynergyKind
}

const KIND_TEXT: Record<SynergyKind, string> = {
  stack: '可消耗其层数追加伤害',
  lifesteal: '可按其层数吸血',
  forcedCrit: '对带其的目标必定暴击',
}

interface SpecHooks {
  applies?: { id: StatusId }[]
  consumeStacks?: { id: StatusId }
  lifesteal?: { id: StatusId }
  forcedCritWhen?: StatusId[]
}

function appliedOf(m: MoveDef): StatusId[] {
  const s = m.spec as SpecHooks
  return (s.applies ?? []).map((a) => a.id)
}

function benefitsOf(m: MoveDef): { status: StatusId; kind: SynergyKind }[] {
  const s = m.spec as SpecHooks
  const out: { status: StatusId; kind: SynergyKind }[] = []
  if (s.consumeStacks) out.push({ status: s.consumeStacks.id, kind: 'stack' })
  if (s.lifesteal) out.push({ status: s.lifesteal.id, kind: 'lifesteal' })
  for (const id of s.forcedCritWhen ?? []) out.push({ status: id, kind: 'forcedCrit' })
  return out
}

/** 同职业内所有「前招挂状态、后招吃状态」的协同对。只查自身职业的招式表 */
export function synergyOf(cls: ClassId): SkillSynergy[] {
  if (!Object.prototype.hasOwnProperty.call(MOVES, cls)) return []
  const moves = MOVES[cls].moves
  const out: SkillSynergy[] = []
  for (const from of moves) {
    for (const to of moves) {
      if (from === to) continue
      for (const id of appliedOf(from)) {
        for (const b of benefitsOf(to)) {
          if (b.status === id) out.push({ from: from.name, to: to.name, status: id, kind: b.kind })
        }
      }
    }
  }
  return out
}

/**
 * 等级 level 下已学会的协同：前后两招都在 skillsOf 里才返回，
 * 避免技能页提前告诉玩家一个还用不上的组合。
 */
export function synergyUnlockedOf(cls: ClassId, level: number): SkillSynergy[] {
  const learned = new Set(skillsOf(cls, level).map((m) => m.name))
  return synergyOf(cls).filter((s) => learned.has(s.from) && learned.has(s.to))
}

/** 一条协同的玩家可读提示，一句话 */
export function synergyHint(s: SkillSynergy): string {
  const name = STATUSES[s.status].name
  return `先用「${s.from}」挂上「${name}」，再用「${s.to}」${KIND_TEXT[s.kind]}`
}
