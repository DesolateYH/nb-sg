/**
 * NPC 邋遢 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Sloppiness {
  text: string
  level: number
}

export const SLOPPINESSES: Record<string, Sloppiness> = {
  huolang: { text: '货箱到处堆。', level: 8 },
  tiejiang: { text: '炉边铁屑踩一脚。', level: 7 },
  xuanshangpai: { text: '告示贴得歪歪扭扭。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Sloppiness | null => {
  if (!isNpc(id) || !SLOPPINESSES[id]) return null
  return { ...SLOPPINESSES[id] }
}

/** 邋遢（副本），未知给 null */
export function sloppinessOf(id: unknown): Sloppiness | null { return find(id) }
/** 文字，未知给空串 */
export function sloppinessLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function sloppinessLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isSloppy(id: unknown): boolean { return sloppinessLevel(id) >= 6 }
/** 全部 NPC id */
export function sloppinessIds(): string[] { return Object.keys(SLOPPINESSES) }
