/**
 * NPC 好奇 —— 对新奇事有多上心，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Curiosity {
  text: string
  level: number
}

export const CURIOSITIES: Record<string, Curiosity> = {
  huolang: { text: '什么新鲜货都想瞧一眼。', level: 6 },
  tiejiang: { text: '只对新的矿感兴趣。', level: 3 },
  xuanshangpai: { text: '一张新告示能念半天。', level: 9 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Curiosity | null => {
  if (!isNpc(id) || !CURIOSITIES[id]) return null
  return { ...CURIOSITIES[id] }
}

/** 好奇心（副本），未知给 null */
export function curiosityOf(id: unknown): Curiosity | null {
  return find(id)
}

/** 文字，未知给空串 */
export function curiosityLine(id: unknown): string {
  const c = find(id)
  return c ? c.text : ''
}

/** 好奇程度，未知给 0 */
export function curiosityLevel(id: unknown): number {
  const c = find(id)
  return c ? c.level : 0
}

/** 是否特别爱打听（>=7） */
export function isNosy(id: unknown): boolean {
  return curiosityLevel(id) >= 7
}

/** 全部 NPC id */
export function curiosityIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}
