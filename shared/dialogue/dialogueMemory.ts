/**
 * 对话记忆 —— NPC 记得玩家做过的哪些事，按 key 查询，纯数据。
 *
 * ⚠ 词条 demo 自创。不进协议存档，两端现算同值。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface MemoryFact {
  key: string
  text: string
}

export const MEMORY: Record<string, MemoryFact[]> = {
  huolang: [
    { key: 'bought', text: '你买过他的药。' },
    { key: 'road', text: '你问过谷外的路。' },
  ],
  tiejiang: [
    { key: 'forged', text: '你找他打过兵器。' },
    { key: 'ore', text: '你带来过赤铁矿。' },
  ],
  xuanshangpai: [
    { key: 'bounty', text: '你接过他念的告示。' },
    { key: 'stele', text: '你问过碑上的字。' },
  ],
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const copy = (m: MemoryFact): MemoryFact => ({ ...m })

/** 记忆名录（副本），未知给空数组 */
export function rememberOf(id: unknown): MemoryFact[] {
  if (!isNpc(id) || !MEMORY[id]) return []
  return MEMORY[id].map(copy)
}

/** 某条记忆的文字，未知给空串 */
export function memoryFact(id: unknown, key: unknown): string {
  if (!isNpc(id) || typeof key !== 'string') return ''
  const hit = MEMORY[id].find((m) => m.key === key)
  return hit ? hit.text : ''
}

/** 是否记得某事 */
export function hasMemory(id: unknown, key: unknown): boolean {
  if (!isNpc(id) || typeof key !== 'string') return false
  return MEMORY[id].some((m) => m.key === key)
}

/** 记忆条数 */
export function memoryCount(id: unknown): number {
  return isNpc(id) && MEMORY[id] ? MEMORY[id].length : 0
}

/** 一行可读，未知给空串 */
export function memoryLine(id: unknown): string {
  return rememberOf(id).map((m) => m.text).join(' ')
}
