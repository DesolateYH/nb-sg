/**
 * NPC 情绪化 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Emotionality {
  text: string
  level: number
}

export const EMOTIONALITIES: Record<string, Emotionality> = {
  huolang: { text: '一会儿笑一会儿叹。', level: 8 },
  tiejiang: { text: '炉温差就摔锤。', level: 7 },
  xuanshangpai: { text: '告示念错了就急。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Emotionality | null => {
  if (!isNpc(id) || !EMOTIONALITIES[id]) return null
  return { ...EMOTIONALITIES[id] }
}

/** 情绪化（副本），未知给 null */
export function emotionalityOf(id: unknown): Emotionality | null { return find(id) }
/** 文字，未知给空串 */
export function emotionalityLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function emotionalityLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isEmotional(id: unknown): boolean { return emotionalityLevel(id) >= 6 }
/** 全部 NPC id */
export function emotionalityIds(): string[] { return Object.keys(EMOTIONALITIES) }
