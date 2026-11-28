/**
 * NPC 精明 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Shrewd {
  text: string
  level: number
}

export const SHREWDS: Record<string, Shrewd> = {
  huolang: { text: '一眼看出你还价的地步。', level: 9 },
  tiejiang: { text: '听锤声就估出成色。', level: 6 },
  xuanshangpai: { text: '告示边角的字也看得清。', level: 8 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Shrewd | null => {
  if (!isNpc(id) || !SHREWDS[id]) return null
  return { ...SHREWDS[id] }
}

/** 精明（副本），未知给 null */
export function shrewdOf(id: unknown): Shrewd | null { return find(id) }
/** 文字，未知给空串 */
export function shrewdLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function shrewdLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isShrewd(id: unknown): boolean { return shrewdLevel(id) >= 7 }
/** 全部 NPC id */
export function shrewdIds(): string[] { return Object.keys(SHREWDS) }
