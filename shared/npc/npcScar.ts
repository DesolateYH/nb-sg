/**
 * NPC 伤疤 —— 身上留下的旧伤，纯数据。
 *
 * ⚠ 伤疤文案 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Scar {
  id: string
  text: string
}

export const SCARS: Record<string, Scar[]> = {
  huolang: [],
  tiejiang: [{ id: 'hand', text: '虎口一道旧疤，握锤磨出来的。' }],
  xuanshangpai: [{ id: 'brow', text: '眉尾被木牌划过一道。' }],
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const copy = (s: Scar): Scar => ({ ...s })

/** 伤疤（深副本），未知给空 */
export function scarOf(id: unknown): Scar[] {
  if (!isNpc(id) || !SCARS[id]) return []
  return SCARS[id].map(copy)
}

/** 一行可读，未知给空串 */
export function scarLine(id: unknown): string {
  return scarOf(id).map((s) => s.text).join(' ')
}

/** 伤疤数 */
export function scarCount(id: unknown): number {
  return scarOf(id).length
}

/** 是否有某道疤 */
export function hasScar(id: unknown, scarId: unknown): boolean {
  if (typeof scarId !== 'string') return false
  return scarOf(id).some((s) => s.id === scarId)
}

/** 全部 NPC id */
export function scarIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}
