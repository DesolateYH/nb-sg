/**
 * 沉默停顿 —— 被问到某些话题时 NPC 先愣一下，纯数据。
 *
 * ⚠ 话题与停顿时长 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Silence {
  ticks: number
  text: string
}

export const SILENCES: Record<string, Record<string, Silence>> = {
  huolang: {
    debts: { ticks: 30, text: '他低头擦了擦摊板。' },
    loss: { ticks: 45, text: '半晌没接话。' },
  },
  tiejiang: {
    oldroad: { ticks: 60, text: '锤子停在半空。' },
    badsteel: { ticks: 40, text: '炉火噼啪响了一声。' },
  },
  xuanshangpai: {
    ghost: { ticks: 55, text: '他回头看了一眼碑林。' },
    coward: { ticks: 25, text: '嘴张了张又合上。' },
  },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)

const find = (id: unknown, topic: unknown): Silence | null => {
  if (!isNpc(id) || typeof topic !== 'string') return null
  const table = SILENCES[id]
  if (!table || !Object.prototype.hasOwnProperty.call(table, topic)) return null
  return { ...table[topic] }
}

/** 停顿（副本），未知给 null */
export function silenceOf(id: unknown, topic: unknown): Silence | null {
  return find(id, topic)
}

/** 停顿 tick 数，未知给 0 */
export function silenceTicks(id: unknown, topic: unknown): number {
  const s = find(id, topic)
  return s ? s.ticks : 0
}

/** 是否有停顿 */
export function isSilent(id: unknown, topic: unknown): boolean {
  return find(id, topic) !== null
}

/** 该 NPC 会沉默的话题 */
export function silenceTopics(id: unknown): string[] {
  if (!isNpc(id) || !SILENCES[id]) return []
  return Object.keys(SILENCES[id])
}

/** 一行可读，未知给空串 */
export function silenceLine(id: unknown, topic: unknown): string {
  const s = find(id, topic)
  return s ? `（沉默 ${s.ticks} tick）${s.text}` : ''
}
