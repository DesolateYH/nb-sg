/**
 * NPC 热切 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Fervent {
  text: string
  level: number
}

export const FERVENTS: Record<string, Fervent> = {
  huolang: { text: '一听新鲜事就凑过来。', level: 9 },
  tiejiang: { text: '炉火一起就兴奋。', level: 6 },
  xuanshangpai: { text: '告示一贴就念。', level: 8 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Fervent | null => {
  if (!isNpc(id) || !FERVENTS[id]) return null
  return { ...FERVENTS[id] }
}

/** 热切（副本），未知给 null */
export function ferventOf(id: unknown): Fervent | null { return find(id) }
/** 文字，未知给空串 */
export function ferventLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function ferventLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isFervent(id: unknown): boolean { return ferventLevel(id) >= 7 }
/** 全部 NPC id */
export function ferventIds(): string[] { return Object.keys(FERVENTS) }
