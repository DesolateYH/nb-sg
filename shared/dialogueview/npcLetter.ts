/**
 * NPC 书信往来 —— 托你带的话写成了什么样，纯数据。
 *
 * ⚠ 文案与口吻 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Letter {
  text: string
  tone: string
}

export const LETTERS: Record<string, Letter> = {
  huolang: { text: '见字如面，货照旧。', tone: 'formal' },
  tiejiang: { text: '铁已打好，来取。', tone: 'plain' },
  xuanshangpai: { text: '告示又换，勿念。', tone: 'formal' },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Letter | null => {
  if (!isNpc(id) || !LETTERS[id]) return null
  return { ...LETTERS[id] }
}

/** 书信（副本），未知给 null */
export function letterOf(id: unknown): Letter | null {
  return find(id)
}

/** 书信文字，未知给空串 */
export function letterLine(id: unknown): string {
  const l = find(id)
  return l ? l.text : ''
}

/** 口吻，未知给空串 */
export function letterTone(id: unknown): string {
  const l = find(id)
  return l ? l.tone : ''
}

/** 是否正式书信 */
export function isFormalLetter(id: unknown): boolean {
  return letterTone(id) === 'formal'
}

/** 全部 NPC id */
export function letterIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}
