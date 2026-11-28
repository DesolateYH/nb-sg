/**
 * 声望对 NPC 态度 —— 声望与交谈次数共同决定对方愿不愿深谈。
 *
 * 两个数值外部传入；纯数据、不进协议存档。分档门槛 demo 自创。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface AttitudeTier {
  id: 'cold' | 'warm' | 'revere'
  label: string
  bonus: number
}

export const attitudeTiers: readonly AttitudeTier[] = [
  { id: 'cold', label: '冷淡', bonus: 0 },
  { id: 'warm', label: '和气', bonus: 2 },
  { id: 'revere', label: '敬重', bonus: 5 },
] as const

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)

const clean = (v: number): number =>
  Number.isFinite(v) && v >= 0 && Number.isInteger(v) ? v : 0

const scoreOf = (rep: number, talks: number): number =>
  Math.min(10, clean(rep) / 100) + Math.min(10, clean(talks) / 10)

/** 态度档 id，未知 NPC 给 cold */
export function attitudeOf(id: unknown, rep: number, talks: number): AttitudeTier['id'] {
  if (!isNpc(id)) return 'cold'
  const s = scoreOf(rep, talks)
  return s >= 8 ? 'revere' : s >= 2 ? 'warm' : 'cold'
}

/** 态度对应的对话加成，未知给 0 */
export function attitudeBonus(id: unknown, rep: number, talks: number): number {
  if (!isNpc(id)) return 0
  const tier = attitudeTiers.find((t) => t.id === attitudeOf(id, rep, talks))!
  return tier.bonus
}

/** 是否愿意深谈 */
export function isReceptive(id: unknown, rep: number, talks: number): boolean {
  const tier = attitudeOf(id, rep, talks)
  return tier === 'warm' || tier === 'revere'
}

/** 一行可读，未知给空串 */
export function attitudeLine(id: unknown, rep: number, talks: number): string {
  if (!isNpc(id)) return ''
  const name = NPC_PROFILES.find((p) => p.id === id)!.name
  const tier = attitudeTiers.find((t) => t.id === attitudeOf(id, rep, talks))!
  return `${name}对你${tier.label}（加成 +${tier.bonus}）`
}
