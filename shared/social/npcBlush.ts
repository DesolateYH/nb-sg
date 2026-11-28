/**
 * NPC 害羞反应 —— 被夸时脸上挂不住的样子，纯数据。
 *
 * ⚠ 反应与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Blush {
  text: string
  level: number
}

export const BLUSHES: Record<string, Blush> = {
  huolang: { text: '摆摆手说不敢当。', level: 1 },
  tiejiang: { text: '耳朵根有点红。', level: 2 },
  xuanshangpai: { text: '笑得满脸皱纹都开了。', level: 4 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Blush | null => {
  if (!isNpc(id) || !BLUSHES[id]) return null
  return { ...BLUSHES[id] }
}

/** 害羞反应（副本），未知给 null */
export function blushOf(id: unknown): Blush | null {
  return find(id)
}

/** 害羞程度，未知给 0 */
export function blushLevel(id: unknown): number {
  const b = find(id)
  return b ? b.level : 0
}

/** 是否容易害羞（>=3） */
export function isShy(id: unknown): boolean {
  return blushLevel(id) >= 3
}

/** 全部 NPC id */
export function blushIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}

/** 一行可读，未知给空串 */
export function blushLine(id: unknown): string {
  const b = find(id)
  return b ? `${b.text}（${b.level}）` : ''
}
