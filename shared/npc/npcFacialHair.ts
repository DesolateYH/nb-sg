/**
 * NPC 胡须 —— 脸上那点毛发，纯数据。
 *
 * ⚠ 描述与样式档 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface FacialHair {
  text: string
  style: number
}

export const FACIAL_HAIR: Record<string, FacialHair> = {
  huolang: { text: '下巴干净', style: 0 },
  tiejiang: { text: '络腮胡茬', style: 3 },
  xuanshangpai: { text: '稀疏的白须', style: 2 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): FacialHair | null => {
  if (!isNpc(id) || !FACIAL_HAIR[id]) return null
  return { ...FACIAL_HAIR[id] }
}

/** 胡须（副本），未知给 null */
export function facialHairOf(id: unknown): FacialHair | null {
  return find(id)
}

/** 胡须描述，未知给空串 */
export function facialHairLine(id: unknown): string {
  const f = find(id)
  return f ? f.text : ''
}

/** 样式档，未知给 0 */
export function hairStyleScore(id: unknown): number {
  const f = find(id)
  return f ? f.style : 0
}

/** 是否有明显胡须（>=2） */
export function hasBeard(id: unknown): boolean {
  return hairStyleScore(id) >= 2
}

/** 全部 NPC id */
export function facialHairIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}
