/**
 * NPC 赠礼说法 —— 收礼时那句话的口吻，纯数据。
 *
 * ⚠ 文案与口吻 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface GiftWord {
  text: string
  tone: string
}

export const WORDS: Record<string, GiftWord> = {
  huolang: { text: '哎哟，这可破费了。', tone: 'warm' },
  tiejiang: { text: '东西放下吧。', tone: 'plain' },
  xuanshangpai: { text: '下回别这样。', tone: 'plain' },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): GiftWord | null => {
  if (!isNpc(id) || !WORDS[id]) return null
  return { ...WORDS[id] }
}

/** 赠礼说法（副本），未知给 null */
export function wordOf(id: unknown): GiftWord | null {
  return find(id)
}

/** 说法文字，未知给空串 */
export function wordLine(id: unknown): string {
  const w = find(id)
  return w ? w.text : ''
}

/** 口吻，未知给空串 */
export function wordTone(id: unknown): string {
  const w = find(id)
  return w ? w.tone : ''
}

/** 是否热情口吻 */
export function isWarmWord(id: unknown): boolean {
  return wordTone(id) === 'warm'
}

/** 全部 NPC id */
export function wordIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}
