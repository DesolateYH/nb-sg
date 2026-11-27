/**
 * NPC 无畏 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Dauntless {
  text: string
  level: number
}

export const DAUNTLESSES: Record<string, Dauntless> = {
  huolang: { text: '敢走最险的路。', level: 9 },
  tiejiang: { text: '敢接最难的单。', level: 8 },
  xuanshangpai: { text: '敢深夜进碑林。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Dauntless | null => {
  if (!isNpc(id) || !DAUNTLESSES[id]) return null
  return { ...DAUNTLESSES[id] }
}

/** 无畏（副本），未知给 null */
export function dauntlessOf(id: unknown): Dauntless | null { return find(id) }
/** 文字，未知给空串 */
export function dauntlessLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function dauntlessLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isDauntless(id: unknown): boolean { return dauntlessLevel(id) >= 7 }
/** 全部 NPC id */
export function dauntlessIds(): string[] { return Object.keys(DAUNTLESSES) }
