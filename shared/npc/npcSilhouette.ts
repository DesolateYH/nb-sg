/**
 * NPC 剪影 —— 远处看过去的样子，纯数据。
 *
 * ⚠ 文案与宽度档 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Silhouette {
  text: string
  width: number
}

export const SILHOUETTES: Record<string, Silhouette> = {
  huolang: { text: '挑子压肩，身形瘦长', width: 5 },
  tiejiang: { text: '肩宽背厚，像座铁塔', width: 9 },
  xuanshangpai: { text: '微微佝偻，一手背后', width: 4 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Silhouette | null => {
  if (!isNpc(id) || !SILHOUETTES[id]) return null
  return { ...SILHOUETTES[id] }
}

/** 剪影（副本），未知给 null */
export function silhouetteOf(id: unknown): Silhouette | null {
  return find(id)
}

/** 剪影文字，未知给空串 */
export function silhouetteLine(id: unknown): string {
  const s = find(id)
  return s ? s.text : ''
}

/** 宽度档，未知给 0 */
export function widthOf(id: unknown): number {
  const s = find(id)
  return s ? s.width : 0
}

/** 是否宽厚（>=8） */
export function isBroad(id: unknown): boolean {
  return widthOf(id) >= 8
}

/** 全部 NPC id */
export function silhouetteIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}
