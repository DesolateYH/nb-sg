/**
 * NPC 对话滚动 —— 说话时文字一行行冒出来的速度，纯数据。
 *
 * ⚠ 速度与文案 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Scroll {
  text: string
  speed: number
}

export const SCROLLS: Record<string, Scroll> = {
  huolang: { text: '字冒得快，性子急。', speed: 30 },
  tiejiang: { text: '一字一顿。', speed: 12 },
  xuanshangpai: { text: '念告示的节奏。', speed: 20 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Scroll | null => {
  if (!isNpc(id) || !SCROLLS[id]) return null
  return { ...SCROLLS[id] }
}

/** 滚动（副本），未知给 null */
export function scrollOf(id: unknown): Scroll | null {
  return find(id)
}

/** 滚动速度，未知给 0 */
export function scrollSpeed(id: unknown): number {
  const s = find(id)
  return s ? s.speed : 0
}

/** 是否慢速（<=20） */
export function isSlow(id: unknown): boolean {
  const v = scrollSpeed(id)
  return v > 0 && v <= 20
}

/** 全部 NPC id */
export function scrollIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}

/** 一行可读，未知给空串 */
export function scrollLine(id: unknown): string {
  const s = find(id)
  return s ? `${s.text}（${s.speed}）` : ''
}
