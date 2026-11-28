/**
 * NPC 自豪感 —— 最拿得出手的那件事，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Pride {
  text: string
  level: number
}

export const PRIDES: Record<string, Pride> = {
  huolang: { text: '三代人的货挑子，没短过一两。', level: 5 },
  tiejiang: { text: '打过的剑，剑剑能斩铁。', level: 9 },
  xuanshangpai: { text: '碑上的字，认全了。', level: 7 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Pride | null => {
  if (!isNpc(id) || !PRIDES[id]) return null
  return { ...PRIDES[id] }
}

/** 自豪（副本），未知给 null */
export function prideOf(id: unknown): Pride | null {
  return find(id)
}

/** 自豪程度，未知给 0 */
export function prideLevel(id: unknown): number {
  const v = find(id)
  return v ? v.level : 0
}

/** 是否很自负（>=7） */
export function isProud(id: unknown): boolean {
  return prideLevel(id) >= 7
}

/** 全部 NPC id */
export function prideIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}

/** 一行可读，未知给空串 */
export function prideLine(id: unknown): string {
  const v = find(id)
  return v ? `${v.text}（${v.level}）` : ''
}
