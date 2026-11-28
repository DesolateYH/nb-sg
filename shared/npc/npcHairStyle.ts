/**
 * NPC 发式 —— 头发怎么打理，纯数据。
 *
 * ⚠ 发式与长度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Hairstyle {
  text: string
  length: number
}

export const HAIRSTYLES: Record<string, Hairstyle> = {
  huolang: { text: '短发，拿布条束着', length: 1 },
  tiejiang: { text: '披散的及肩发', length: 2 },
  xuanshangpai: { text: '花白的发髻', length: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Hairstyle | null => {
  if (!isNpc(id) || !HAIRSTYLES[id]) return null
  return { ...HAIRSTYLES[id] }
}

/** 发式（副本），未知给 null */
export function hairstyleOf(id: unknown): Hairstyle | null {
  return find(id)
}

/** 发式文字，未知给空串 */
export function hairstyleLine(id: unknown): string {
  const h = find(id)
  return h ? h.text : ''
}

/** 头发长度档，未知给 0 */
export function hairLength(id: unknown): number {
  const h = find(id)
  return h ? h.length : 0
}

/** 是否长发（>=2） */
export function isLongHair(id: unknown): boolean {
  return hairLength(id) >= 2
}

/** 全部 NPC id */
export function hairstyleIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}
