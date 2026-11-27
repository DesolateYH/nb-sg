/**
 * NPC 怀旧 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Nostalgia {
  text: string
  level: number
}

export const NOSTALGIAS: Record<string, Nostalgia> = {
  huolang: { text: '总提起三代前的货路。', level: 9 },
  tiejiang: { text: '念叨旧道那年。', level: 8 },
  xuanshangpai: { text: '碑上的旧字看了又看。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Nostalgia | null => {
  if (!isNpc(id) || !NOSTALGIAS[id]) return null
  return { ...NOSTALGIAS[id] }
}

/** 怀旧（副本），未知给 null */
export function nostalgiaOf(id: unknown): Nostalgia | null { return find(id) }
/** 文字，未知给空串 */
export function nostalgiaLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function nostalgiaLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isNostalgic(id: unknown): boolean { return nostalgiaLevel(id) >= 7 }
/** 全部 NPC id */
export function nostalgiaIds(): string[] { return Object.keys(NOSTALGIAS) }
