/**
 * NPC 口音浓淡 —— 说话带多少乡音，纯数据。
 *
 * ⚠ 口音与浓度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Accent {
  text: string
  strength: number
}

export const ACCENTS: Record<string, Accent> = {
  huolang: { text: '带点巴郡腔', strength: 2 },
  tiejiang: { text: '一口乱石岗土话', strength: 4 },
  xuanshangpai: { text: '残碑林的老官话', strength: 1 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Accent | null => {
  if (!isNpc(id) || !ACCENTS[id]) return null
  return { ...ACCENTS[id] }
}

/** 口音（副本），未知给 null */
export function accentOf(id: unknown): Accent | null {
  return find(id)
}

/** 口音说明，未知给空串 */
export function accentText(id: unknown): string {
  const a = find(id)
  return a ? a.text : ''
}

/** 口音浓度，未知给 0 */
export function accentStrength(id: unknown): number {
  const a = find(id)
  return a ? a.strength : 0
}

/** 是否浓重乡音（>=3） */
export function isStrongAccent(id: unknown): boolean {
  return accentStrength(id) >= 3
}

/** 全部有口音的 NPC id */
export function accentIds(): string[] {
  return NPC_PROFILES.map((p) => p.id).filter(isNpc)
}
