/**
 * NPC 称呼后缀 —— 名字后面挂的那个字，纯数据。
 *
 * ⚠ 后缀与亲昵度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Suffix {
  text: string
  warmth: number
}

export const SUFFIXES: Record<string, Suffix> = {
  huolang: { text: '四哥', warmth: 6 },
  tiejiang: { text: '铁叔', warmth: 4 },
  xuanshangpai: { text: '守伯', warmth: 5 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Suffix | null => {
  if (!isNpc(id) || !SUFFIXES[id]) return null
  return { ...SUFFIXES[id] }
}

/** 后缀（副本），未知给 null */
export function suffixOf(id: unknown): Suffix | null {
  return find(id)
}

/** 后缀文字，未知给空串 */
export function suffixLine(id: unknown): string {
  const s = find(id)
  return s ? s.text : ''
}

/** 亲昵度，未知给 0 */
export function suffixWarmth(id: unknown): number {
  const s = find(id)
  return s ? s.warmth : 0
}

/** 是否亲昵后缀（>=5） */
export function isWarmSuffix(id: unknown): boolean {
  return suffixWarmth(id) >= 5
}

/** 全部 NPC id */
export function suffixIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}
