/**
 * NPC 懦弱 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Cowardly {
  text: string
  level: number
}

export const COWARDLIES: Record<string, Cowardly> = {
  huolang: { text: '听见动静就躲。', level: 8 },
  tiejiang: { text: '重活不敢碰。', level: 9 },
  xuanshangpai: { text: '碑林白天也怕。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Cowardly | null => {
  if (!isNpc(id) || !COWARDLIES[id]) return null
  return { ...COWARDLIES[id] }
}

/** 懦弱（副本），未知给 null */
export function cowardlyOf(id: unknown): Cowardly | null { return find(id) }
/** 文字，未知给空串 */
export function cowardlyLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function cowardlyLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isCowardly(id: unknown): boolean { return cowardlyLevel(id) >= 6 }
/** 全部 NPC id */
export function cowardlyIds(): string[] { return Object.keys(COWARDLIES) }
