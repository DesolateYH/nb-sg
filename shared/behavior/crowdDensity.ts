/**
 * 热闹程度 —— NPC 周围人多人少，按 tick 派生三档。
 *
 * ⚠ 周期与门槛 demo 自创。纯叙事、不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface CrowdLevel {
  id: string
  label: string
  score: number
}

export const CROWD_LEVELS: readonly CrowdLevel[] = [
  { id: 'quiet', label: '冷清', score: 0 },
  { id: 'normal', label: '如常', score: 1 },
  { id: 'packed', label: '拥挤', score: 2 },
] as const

const CYCLE = 12000
const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const safeTick = (t: number): number =>
  Number.isFinite(t) && t >= 0 && Number.isInteger(t) ? t : 0

const TEXT: Record<string, string> = {
  quiet: '周围没什么人，说话不用压着嗓子。',
  normal: '三三两两的旅人，耳边有些动静。',
  packed: '围了一圈人，挤都挤不进去。',
}

/** 热闹档 id，未知给空串 */
export function crowdOf(id: unknown, tick: number): string {
  if (!isNpc(id)) return ''
  const t = safeTick(tick) % CYCLE
  if (t >= 2000 && t < 6000) return 'packed'
  if (t >= 6000 && t < 9000) return 'normal'
  return 'quiet'
}

/** 热闹分值，未知给 0 */
export function crowdScore(id: unknown, tick: number): number {
  const level = CROWD_LEVELS.find((c) => c.id === crowdOf(id, tick))
  return level ? level.score : 0
}

/** 是否拥挤 */
export function isCrowded(id: unknown, tick: number): boolean {
  return crowdOf(id, tick) === 'packed'
}

/** 热闹说明，未知给空串 */
export function crowdText(id: unknown, tick: number): string {
  const level = crowdOf(id, tick)
  return level ? TEXT[level] : ''
}

/** 一行可读，未知给空串 */
export function crowdLine(id: unknown, tick: number): string {
  const level = CROWD_LEVELS.find((c) => c.id === crowdOf(id, tick))
  if (!level) return ''
  return `${level.label}：${crowdText(id, tick)}`
}
