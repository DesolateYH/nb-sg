/**
 * NPC 天生轻信 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface TrustingNature {
  text: string
  level: number
}

export const TRUSTINGNATURES: Record<string, TrustingNature> = {
  huolang: { text: '谁说话都先点头。', level: 8 },
  tiejiang: { text: '料说是好就收。', level: 5 },
  xuanshangpai: { text: '告示写着就照办。', level: 7 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): TrustingNature | null => {
  if (!isNpc(id) || !TRUSTINGNATURES[id]) return null
  return { ...TRUSTINGNATURES[id] }
}

/** 天生轻信（副本），未知给 null */
export function trustingNatureOf(id: unknown): TrustingNature | null { return find(id) }
/** 文字，未知给空串 */
export function trustingNatureLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function trustingNatureLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isTrustingNature(id: unknown): boolean { return trustingNatureLevel(id) >= 6 }
/** 全部 NPC id */
export function trustingNatureIds(): string[] { return Object.keys(TRUSTINGNATURES) }
