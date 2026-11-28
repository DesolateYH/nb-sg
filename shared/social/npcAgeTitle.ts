/**
 * NPC 年龄称谓 —— 按年龄给称谓，也按玩家年龄看是长辈还是同辈，纯数据。
 *
 * ⚠ 门槛与称谓 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface AgeTitle {
  id: string
  label: string
  minAge: number
}

export const AGE_TITLES: readonly AgeTitle[] = [
  { id: 'young', label: '少', minAge: 0 },
  { id: 'adult', label: '壮', minAge: 30 },
  { id: 'elder', label: '老', minAge: 55 },
] as const

const clean = (v: number): number =>
  Number.isFinite(v) && v >= 0 && Number.isInteger(v) ? v : 0

const tierFor = (age: number): AgeTitle => {
  const a = clean(age)
  let tier = AGE_TITLES[0]
  for (const t of AGE_TITLES) if (a >= t.minAge) tier = t
  return tier
}

/** 按年龄给称谓 id，坏值退首档 */
export function titleOfAge(age: number): string {
  return tierFor(age).id
}

/** 相对玩家年龄看 NPC：把玩家年龄作为参照偏移 */
export function titleFor(npcId: unknown, playerAge: number): string {
  if (typeof npcId !== 'string') return ''
  const npc = NPC_PROFILES.find((p) => p.id === npcId)
  if (!npc) return ''
  const relative = Math.max(0, npc.age - clean(playerAge) + 10)
  return titleOfAge(relative)
}

/** 是否长辈档 */
export function isElderTitle(age: number): boolean {
  return titleOfAge(age) === 'elder'
}

/** 档位数 */
export function tierCount(): number {
  return AGE_TITLES.length
}

/** 一行可读，未知给空串 */
export function titleLine(npcId: unknown): string {
  if (typeof npcId !== 'string') return ''
  const npc = NPC_PROFILES.find((p) => p.id === npcId)
  if (!npc) return ''
  const t = tierFor(npc.age)
  return `${npc.name}：${t.label}（${npc.age} 岁）`
}
