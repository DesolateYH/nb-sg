/**
 * NPC 惜字如金 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface ReservedSpeech {
  text: string
  level: number
}

export const RESERVEDSPEECHS: Record<string, ReservedSpeech> = {
  huolang: { text: '一句答完就不说了。', level: 7 },
  tiejiang: { text: '锤子比话多。', level: 9 },
  xuanshangpai: { text: '告示念完就走人。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): ReservedSpeech | null => {
  if (!isNpc(id) || !RESERVEDSPEECHS[id]) return null
  return { ...RESERVEDSPEECHS[id] }
}

/** 惜字如金（副本），未知给 null */
export function reservedSpeechOf(id: unknown): ReservedSpeech | null { return find(id) }
/** 文字，未知给空串 */
export function reservedSpeechLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function reservedSpeechLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isReservedSpeech(id: unknown): boolean { return reservedSpeechLevel(id) >= 6 }
/** 全部 NPC id */
export function reservedSpeechIds(): string[] { return Object.keys(RESERVEDSPEECHS) }
