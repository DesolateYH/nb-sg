/**
 * NPC 气息 —— 靠近时闻到的味道，纯数据。
 *
 * ⚠ 气息与浓度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from './npcIdentity'

export interface Scent {
  text: string
  strength: number
}

export const SCENTS: Record<string, Scent> = {
  huolang: { text: '淡淡的笋干与草药味', strength: 1 },
  tiejiang: { text: '炭火与铁锈味', strength: 4 },
  xuanshangpai: { text: '旧纸和墨味', strength: 2 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Scent | null => {
  if (!isNpc(id) || !SCENTS[id]) return null
  return { ...SCENTS[id] }
}

/** 气息（副本），未知给 null */
export function scentOf(id: unknown): Scent | null {
  return find(id)
}

/** 气息说明，未知给空串 */
export function scentLine(id: unknown): string {
  const s = find(id)
  return s ? `身上带着${s.text}` : ''
}

/** 气息浓度，未知给 0 */
export function scentStrength(id: unknown): number {
  const s = find(id)
  return s ? s.strength : 0
}

/** 是否浓烈（>=3） */
export function isPungent(id: unknown): boolean {
  return scentStrength(id) >= 3
}

/** 全部有气息的 NPC id */
export function scentIds(): string[] {
  return NPC_PROFILES.map((p) => p.id).filter(isNpc)
}
