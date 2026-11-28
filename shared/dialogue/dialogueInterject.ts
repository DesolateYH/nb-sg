/**
 * 对话插话 —— 玩家话里出现某关键词时，NPC 抢着接一句。
 *
 * 关键词外部传入；纯数据、不进协议存档。词条 demo 自创。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Interjection {
  keyword: string
  text: string
  mood: number
}

export const INTERJECTIONS: Record<string, Interjection[]> = {
  huolang: [
    { keyword: '货', text: '说到货，今天刚到一批。', mood: 1 },
    { keyword: '钱', text: '钱的事好说，童叟无欺。', mood: 0 },
  ],
  tiejiang: [
    { keyword: '铁', text: '铁？这块我认得，是赤铁。', mood: 1 },
    { keyword: '剑', text: '剑要好，先得料好。', mood: 0 },
  ],
  xuanshangpai: [
    { keyword: '告示', text: '告示我天天翻，没有我不知道的。', mood: 1 },
    { keyword: '碑', text: '碑上的字，你问我就对了。', mood: 0 },
  ],
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)

const find = (id: unknown, keyword: unknown): Interjection | null => {
  if (!isNpc(id) || typeof keyword !== 'string') return null
  const hit = INTERJECTIONS[id].find((e) => e.keyword === keyword)
  return hit ? { ...hit } : null
}

/** 命中的插话文本，未命中给空串 */
export function interjectionFor(id: unknown, keyword: unknown): string {
  const hit = find(id, keyword)
  return hit ? hit.text : ''
}

/** 是否有插话 */
export function hasInterjection(id: unknown, keyword: unknown): boolean {
  return find(id, keyword) !== null
}

/** 插话态度 -1/0/1，未命中给 0 */
export function interjectMood(id: unknown, keyword: unknown): number {
  const hit = find(id, keyword)
  return hit ? hit.mood : 0
}

/** 一行可读，未知给空串 */
export function interjectLine(id: unknown, keyword: unknown): string {
  const text = interjectionFor(id, keyword)
  return text ? `（插话）${text}` : ''
}
