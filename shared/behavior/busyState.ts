/**
 * NPC 忙碌状态 —— 由 tick 派生忙闲档，忙时可否搭话。
 *
 * ⚠ 周期 12000 tick 与门槛 demo 自创。纯叙事、不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface BusyLevel {
  id: string
  label: string
  score: number
}

export const BUSY_LEVELS: readonly BusyLevel[] = [
  { id: 'free', label: '闲', score: 0 },
  { id: 'busy', label: '忙', score: 1 },
  { id: 'swamped', label: '大忙', score: 2 },
] as const

const CYCLE = 12000
const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)

const safeTick = (t: number): number =>
  Number.isFinite(t) && t >= 0 && Number.isInteger(t) ? t : 0

const TEXT: Record<string, string> = {
  free: '手头没事，乐意搭话。',
  busy: '手上有活，长话短说。',
  swamped: '忙得脚不沾地，顾不上说话。',
}

/** 忙碌档 id，未知给空串 */
export function busyOf(id: unknown, tick: number): string {
  if (!isNpc(id)) return ''
  const t = safeTick(tick) % CYCLE
  if (t >= 6000 && t < 9000) return 'swamped'
  if (t >= 2000 && t < 6000) return 'busy'
  return 'free'
}

/** 忙碌分数值，未知给 0 */
export function busyScore(id: unknown, tick: number): number {
  const level = BUSY_LEVELS.find((b) => b.id === busyOf(id, tick))
  return level ? level.score : 0
}

/** 是否可以搭话（大忙时不行） */
export function canInteract(id: unknown, tick: number): boolean {
  const level = busyOf(id, tick)
  return level !== '' && level !== 'swamped'
}

/** 忙碌说明，未知给空串 */
export function busyText(id: unknown, tick: number): string {
  const level = busyOf(id, tick)
  return level ? TEXT[level] : ''
}

/** 忙碌标签，未知给空串 */
export function busyLabel(id: unknown, tick: number): string {
  const level = BUSY_LEVELS.find((b) => b.id === busyOf(id, tick))
  return level ? level.label : ''
}
