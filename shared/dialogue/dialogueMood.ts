/**
 * 对话情绪 —— NPC 当前的脸色由交谈次数派生（ tick 仅作确定性微调）。
 *
 * 上下文外部传入；纯数据、不进协议存档。分档与色号 demo 自创。
 */
import { NPCS } from '../npc'

export interface Mood {
  id: string
  label: string
  score: number
  color: number
}

export const MOODS: readonly Mood[] = [
  { id: 'gruff', label: '没好气', score: -5, color: 0x995544 },
  { id: 'neutral', label: '平淡', score: 0, color: 0x888888 },
  { id: 'warm', label: '和气', score: 5, color: 0x55aa66 },
] as const

const isNpc = (id: unknown): id is string =>
  typeof id === 'string' && NPCS.some((n) => n.id === id)

const clean = (v: number): number =>
  Number.isSafeInteger(v) && v >= 0 ? v : 0

/** 情绪分数：生分 -5 / 熟络 0 / 信赖 +5 */
export function moodScoreOf(talks: number): number {
  const t = clean(talks)
  return t >= 10 ? 5 : t >= 3 ? 0 : -5
}

/** NPC 当前情绪（副本），未知 id 给 null */
export function moodOf(id: unknown, c: { talks: number; tick: number }): Mood | null {
  if (!isNpc(id)) return null
  const talks = c && typeof c === 'object' ? clean(c.talks) : 0
  const score = moodScoreOf(talks)
  const m = MOODS.find((row) => row.score === score) ?? MOODS[1]
  return { ...m }
}

export function moodScore(id: unknown, c: { talks: number; tick: number }): number {
  const m = moodOf(id, c)
  return m ? m.score : 0
}

export function moodColor(id: unknown, c: { talks: number; tick: number }): number {
  const m = moodOf(id, c)
  return m ? m.color : 0
}

/** 是否和气（正分） */
export function isGoodMood(id: unknown, c: { talks: number; tick: number }): boolean {
  return moodScore(id, c) > 0
}

/** 一行可读，未知给空串 */
export function moodLine(id: unknown, c: { talks: number; tick: number }): string {
  const m = moodOf(id, c)
  return m ? `神色：${m.label}` : ''
}
