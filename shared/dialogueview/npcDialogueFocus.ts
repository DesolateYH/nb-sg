/**
 * NPC 对话焦点 —— 说话时镜头该多偏向此人，纯数据。
 *
 * ⚠ 权重与文案 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Focus {
  text: string
  weight: number
}

export const FOCUS: Record<string, Focus> = {
  huolang: { text: '稍微把货郎推到画面中间。', weight: 6 },
  tiejiang: { text: '连人带炉一起入画。', weight: 9 },
  xuanshangpai: { text: '连木牌一起框进来。', weight: 7 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Focus | null => {
  if (!isNpc(id) || !FOCUS[id]) return null
  return { ...FOCUS[id] }
}

/** 焦点（副本），未知给 null */
export function focusOf(id: unknown): Focus | null {
  return find(id)
}

/** 焦点权重，未知给 0 */
export function focusWeight(id: unknown): number {
  const f = find(id)
  return f ? f.weight : 0
}

/** 是否强焦点（>=7） */
export function isFocused(id: unknown): boolean {
  return focusWeight(id) >= 7
}

/** 全部 NPC id */
export function focusIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}

/** 一行可读，未知给空串 */
export function focusLine(id: unknown): string {
  const f = find(id)
  return f ? `${f.text}（${f.weight}）` : ''
}
