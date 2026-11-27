/**
 * NPC 命格 —— 江湖人私下给自己算的命，纯数据。
 *
 * ⚠ 命格文案与分值 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Fortune {
  text: string
  score: number
}

export const FORTUNES: Record<string, Fortune> = {
  huolang: { text: '财星照命，但劳碌。', score: 6 },
  tiejiang: { text: '孤星独坐，手艺传家。', score: 5 },
  xuanshangpai: { text: '文书星旺，晚年安稳。', score: 8 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Fortune | null => {
  if (!isNpc(id) || !FORTUNES[id]) return null
  return { ...FORTUNES[id] }
}

/** 命格（副本），未知给 null */
export function fortuneOf(id: unknown): Fortune | null {
  return find(id)
}

/** 命格分值，未知给 0 */
export function fortuneScore(id: unknown): number {
  const f = find(id)
  return f ? f.score : 0
}

/** 是否上佳命格（>=7） */
export function isAuspicious(id: unknown): boolean {
  return fortuneScore(id) >= 7
}

/** 全部 NPC id */
export function fortuneIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}

/** 一行可读，未知给空串 */
export function fortuneLine(id: unknown): string {
  const f = find(id)
  return f ? `${f.text}（${f.score}）` : ''
}
