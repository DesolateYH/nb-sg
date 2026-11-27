/**
 * NPC 对话锚点 —— 气泡挂在头上的偏移，纯数据。
 *
 * ⚠ 偏移数值 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Anchor {
  dx: number
  height: number
}

export const ANCHORS: Record<string, Anchor> = {
  huolang: { dx: 0, height: 48 },
  tiejiang: { dx: 6, height: 42 },
  xuanshangpai: { dx: -4, height: 36 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Anchor | null => {
  if (!isNpc(id) || !ANCHORS[id]) return null
  return { ...ANCHORS[id] }
}

/** 锚点（副本），未知给 null */
export function anchorOf(id: unknown): Anchor | null {
  return find(id)
}

/** 头顶高度，未知给 0 */
export function anchorHeight(id: unknown): number {
  const a = find(id)
  return a ? a.height : 0
}

/** 是否高个（>40） */
export function isRaised(id: unknown): boolean {
  return anchorHeight(id) > 40
}

/** 全部 NPC id */
export function anchorIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}

/** 一行可读，未知给空串 */
export function anchorLine(id: unknown): string {
  const a = find(id)
  return a ? `气泡偏移 (${a.dx}, ${a.height})` : ''
}
