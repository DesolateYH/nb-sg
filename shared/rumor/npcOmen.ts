/**
 * NPC 预兆 —— 每人身上被看作凶吉的迹象，纯数据。
 *
 * ⚠ 预兆与吉凶值 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Omen {
  text: string
  weight: number
}

export const OMENS: Record<string, Omen> = {
  huolang: { text: '秤杆断了要破财。', weight: -2 },
  tiejiang: { text: '炉火连旺三日主大吉。', weight: 4 },
  xuanshangpai: { text: '木牌无风自响，要出事。', weight: -3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Omen | null => {
  if (!isNpc(id) || !OMENS[id]) return null
  return { ...OMENS[id] }
}

/** 预兆（副本），未知给 null */
export function omenOf(id: unknown): Omen | null {
  return find(id)
}

/** 吉凶值，未知给 0 */
export function omenWeight(id: unknown): number {
  const o = find(id)
  return o ? o.weight : 0
}

/** 是否凶兆（<0） */
export function isIllOmen(id: unknown): boolean {
  return omenWeight(id) < 0
}

/** 全部 NPC id */
export function omenIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}

/** 一行可读，未知给空串 */
export function omenLine(id: unknown): string {
  const o = find(id)
  return o ? `${o.text}（${o.weight >= 0 ? '+' : ''}${o.weight}）` : ''
}
