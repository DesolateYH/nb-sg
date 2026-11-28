/**
 * NPC 社交心情 —— 跟人相处时的底色，纯数据。
 *
 * ⚠ 心情文案与数值 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface SocialMood {
  text: string
  value: number
}

export const SOCIAL_MOODS: Record<string, SocialMood> = {
  huolang: { text: '乐呵呵的', value: 3 },
  tiejiang: { text: '不冷不热', value: 0 },
  xuanshangpai: { text: '有点闷', value: -2 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): SocialMood | null => {
  if (!isNpc(id) || !SOCIAL_MOODS[id]) return null
  return { ...SOCIAL_MOODS[id] }
}

/** 社交心情（副本），未知给 null */
export function socialMoodOf(id: unknown): SocialMood | null {
  return find(id)
}

/** 心情文字，未知给空串 */
export function socialMoodLine(id: unknown): string {
  const m = find(id)
  return m ? m.text : ''
}

/** 叠加变化后的心情值，封顶 [-10,10]；坏变化原样返回 */
export function moodDelta(id: unknown, delta: number): number {
  const m = find(id)
  if (!m) return 0
  if (!Number.isFinite(delta) || delta < 0 || !Number.isInteger(delta)) return m.value
  return Math.max(-10, Math.min(10, m.value + delta))
}

/** 是否心情不错（>0） */
export function isCheerful(id: unknown): boolean {
  const m = find(id)
  return !!m && m.value > 0
}

/** 全部 NPC id */
export function socialMoodIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}
