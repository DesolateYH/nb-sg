/**
 * NPC 回答风格 —— 答话是委婉还是直来直去，纯数据。
 *
 * ⚠ 文案与直率度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface AnswerStyle {
  text: string
  score: number
}

export const STYLES: Record<string, AnswerStyle> = {
  huolang: { text: '绕个弯子说好话。', score: 4 },
  tiejiang: { text: '一是一，二是二。', score: 8 },
  xuanshangpai: { text: '先铺垫半晌。', score: 2 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): AnswerStyle | null => {
  if (!isNpc(id) || !STYLES[id]) return null
  return { ...STYLES[id] }
}

/** 回答风格（副本），未知给 null */
export function answerStyleOf(id: unknown): AnswerStyle | null {
  return find(id)
}

/** 风格文字，未知给空串 */
export function styleLine(id: unknown): string {
  const s = find(id)
  return s ? s.text : ''
}

/** 直率度，未知给 0 */
export function styleScore(id: unknown): number {
  const s = find(id)
  return s ? s.score : 0
}

/** 是否直来直去（>=7） */
export function isBlunt(id: unknown): boolean {
  return styleScore(id) >= 7
}

/** 全部 NPC id */
export function styleIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}
