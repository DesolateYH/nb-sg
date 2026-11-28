/**
 * NPC 身高 —— 个头与高矮档，纯数据。
 *
 * ⚠ 身高数值 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export const HEIGHTS: Record<string, number> = {
  huolang: 170,
  tiejiang: 182,
  xuanshangpai: 165,
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)

/** 身高（cm），未知给 0 */
export function heightOf(id: unknown): number {
  if (!isNpc(id) || !Object.prototype.hasOwnProperty.call(HEIGHTS, id)) return 0
  return HEIGHTS[id]
}

/** 身高档，未知给空串 */
export function heightBand(id: unknown): string {
  const h = heightOf(id)
  if (!h) return ''
  return h >= 175 ? 'tall' : h >= 168 ? 'mid' : 'short'
}

/** 是否高个（>=175） */
export function isTall(id: unknown): boolean {
  return heightOf(id) >= 175
}

/** 全部 NPC id */
export function heightIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}

/** 一行可读，未知给空串 */
export function heightLine(id: unknown): string {
  const h = heightOf(id)
  return h ? `${id}：${h} cm` : ''
}
