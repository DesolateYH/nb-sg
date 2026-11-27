/**
 * 对话记忆槽 —— 聊够次数才想起来的旧事，纯数据。
 *
 * ⚠ 记忆与门槛 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface MemorySlot {
  id: string
  text: string
  minTalks: number
}

export const SLOTS: Record<string, MemorySlot[]> = {
  huolang: [
    { id: 'bought', text: '你买过他的药。', minTalks: 2 },
    { id: 'road', text: '你问过谷外的路。', minTalks: 8 },
  ],
  tiejiang: [
    { id: 'forge', text: '你打过兵器。', minTalks: 3 },
    { id: 'ore', text: '你带来过赤铁矿。', minTalks: 10 },
  ],
  xuanshangpai: [
    { id: 'bounty', text: '你接过告示。', minTalks: 2 },
    { id: 'stele', text: '你问过碑上的字。', minTalks: 9 },
  ],
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const copy = (f: MemorySlot): MemorySlot => ({ ...f })

/** 记忆槽（深副本），未知给空 */
export function slotOf(id: unknown): MemorySlot[] {
  if (!isNpc(id) || !SLOTS[id]) return []
  return SLOTS[id].map(copy)
}

/** 第 n 条记忆（副本），坏索引给 null */
export function factAt(id: unknown, index: number): MemorySlot | null {
  if (!isNpc(id) || !SLOTS[id] || !Number.isSafeInteger(index) || index < 0) return null
  return index < SLOTS[id].length ? copy(SLOTS[id][index]) : null
}

/** 交谈够次后记得的事 id，坏次数给空 */
export function recalledFacts(id: unknown, talks: number): string[] {
  if (!isNpc(id) || !SLOTS[id]) return []
  if (!Number.isFinite(talks) || talks < 0 || !Number.isInteger(talks)) return []
  return SLOTS[id].filter((f) => f.minTalks <= talks).map((f) => f.id)
}

/** 是否记得某事 */
export function isRecalled(id: unknown, factId: unknown, talks: number): boolean {
  if (typeof factId !== 'string') return false
  return recalledFacts(id, talks).includes(factId)
}

/** 记忆条数 */
export function slotCount(id: unknown): number {
  return isNpc(id) && SLOTS[id] ? SLOTS[id].length : 0
}
