/**
 * NPC 惊讶 —— 被出乎意料的事惊到时怎么反应，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Surprise {
  text: string
  level: number
}

export const SURPRISES: Record<string, Surprise> = {
  huolang: { text: '手里的秤差点掉了。', level: 5 },
  tiejiang: { text: '锤子停在半空，半天没落。', level: 9 },
  xuanshangpai: { text: '告示贴歪了都没察觉。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Surprise | null => {
  if (!isNpc(id) || !SURPRISES[id]) return null
  return { ...SURPRISES[id] }
}

/** 惊讶反应（副本），未知给 null */
export function surpriseOf(id: unknown): Surprise | null {
  return find(id)
}

/** 反应文字，未知给空串 */
export function surpriseLine(id: unknown): string {
  const s = find(id)
  return s ? s.text : ''
}

/** 惊讶程度，未知给 0 */
export function surpriseLevel(id: unknown): number {
  const s = find(id)
  return s ? s.level : 0
}

/** 是否大吃一惊（>=7） */
export function isShocked(id: unknown): boolean {
  return surpriseLevel(id) >= 7
}

/** 全部 NPC id */
export function surpriseIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}
