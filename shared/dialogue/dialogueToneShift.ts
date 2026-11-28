/**
 * 语气切换 —— 好感越高越温和、越忙越冷硬，纯数据。
 *
 * ⚠ 换算与分档 demo 自创。不进协议存档，两端现算同值。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface ToneState {
  id: string
  label: string
  score: number
  color: number
  text: string
}

export const TONE_STATES: readonly ToneState[] = [
  { id: 'harsh', label: '冷硬', score: -2, color: 0x995544, text: '口气不太客气。' },
  { id: 'neutral', label: '平淡', score: 0, color: 0x888888, text: '不冷不热地应着。' },
  { id: 'gentle', label: '温和', score: 2, color: 0x55aa66, text: '话里带着笑意。' },
] as const

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)

const cleanScore = (v: number): number =>
  Number.isFinite(v) && Number.isInteger(v) ? v : 0

const stateFor = (id: unknown, c: { favor: number; busy: number }): ToneState | null => {
  if (!isNpc(id)) return null
  const raw = c && typeof c === 'object'
    ? cleanScore(Math.floor(c.favor / 50)) - cleanScore(c.busy)
    : 0
  if (raw < 0) return TONE_STATES[0]
  if (raw > 0) return TONE_STATES[2]
  return TONE_STATES[1]
}

/** 语气档 id，未知给空串 */
export function toneOf(id: unknown, c: { favor: number; busy: number }): string {
  const s = stateFor(id, c)
  return s ? s.id : ''
}

/** 语气说明，未知给空串 */
export function toneText(id: unknown, c: { favor: number; busy: number }): string {
  const s = stateFor(id, c)
  return s ? s.text : ''
}

/** 语气色号，未知给 0 */
export function toneColor(id: unknown, c: { favor: number; busy: number }): number {
  const s = stateFor(id, c)
  return s ? s.color : 0
}

/** 语气分值，未知给 0 */
export function toneScore(id: unknown, c: { favor: number; busy: number }): number {
  const s = stateFor(id, c)
  return s ? s.score : 0
}

/** 是否冷硬 */
export function isHarsh(id: unknown, c: { favor: number; busy: number }): boolean {
  return toneOf(id, c) === 'harsh'
}
