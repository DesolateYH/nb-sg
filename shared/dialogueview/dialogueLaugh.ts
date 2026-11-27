/**
 * 对话笑声 —— 不同心情下 NPC 笑的方式，纯数据。
 *
 * ⚠ 笑声文案 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export const LAUGHS: Record<string, Record<string, string>> = {
  huolang: { amused: '呵呵一笑', giggle: '笑出了声', guffaw: '拍着摊板大笑' },
  tiejiang: { amused: '哼了一声', giggle: '嘴角动了动', guffaw: '锤子敲着炉沿大笑' },
  xuanshangpai: { amused: '呵呵', giggle: '笑得直咳嗽', guffaw: '拍着木牌大笑' },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)

const find = (id: unknown, mood: unknown): string => {
  if (!isNpc(id) || typeof mood !== 'string') return ''
  const table = LAUGHS[id]
  return table && Object.prototype.hasOwnProperty.call(table, mood) ? table[mood] : ''
}

/** 笑声，未知给空串 */
export function laughOf(id: unknown, mood: unknown): string {
  return find(id, mood)
}

/** 一行可读，未知给空串 */
export function laughLine(id: unknown, mood: unknown): string {
  const text = find(id, mood)
  return text ? `（${text}）` : ''
}

/** 笑声档数 */
export function laughCount(id: unknown): number {
  if (!isNpc(id) || !LAUGHS[id]) return 0
  return Object.keys(LAUGHS[id]).length
}

/** 是否轻笑（amused 档） */
export function isChuckle(id: unknown, mood: unknown): boolean {
  return mood === 'amused' && find(id, mood) !== ''
}

/** 该 NPC 的心情档 */
export function laughMoods(id: unknown): string[] {
  if (!isNpc(id) || !LAUGHS[id]) return []
  return Object.keys(LAUGHS[id])
}
