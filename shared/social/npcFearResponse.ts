/**
 * NPC 畏惧 —— 被吓到时的样子，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface FearResponse {
  text: string
  level: number
}

export const FEARS: Record<string, FearResponse> = {
  huolang: { text: '往摊子后缩了缩。', level: 4 },
  tiejiang: { text: '握紧锤子，没退。', level: 2 },
  xuanshangpai: { text: '腿一软坐在了碑边。', level: 8 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): FearResponse | null => {
  if (!isNpc(id) || !FEARS[id]) return null
  return { ...FEARS[id] }
}

/** 畏惧表现（副本），未知给 null */
export function fearResponseOf(id: unknown): FearResponse | null {
  return find(id)
}

/** 文字，未知给空串 */
export function fearLine(id: unknown): string {
  const f = find(id)
  return f ? f.text : ''
}

/** 畏惧程度，未知给 0 */
export function fearLevel(id: unknown): number {
  const f = find(id)
  return f ? f.level : 0
}

/** 是否吓坏了（>=7） */
export function isTerrified(id: unknown): boolean {
  return fearLevel(id) >= 7
}

/** 全部 NPC id */
export function fearIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}
