/**
 * NPC 常去之地 —— 最常去的驿站与频次，站点从 WAYSTATIONS 守门。
 *
 * ⚠ 去处与频次 demo 自创。不进协议存档。
 */
import { WAYSTATIONS } from '../waystation'
import { NPC_PROFILES } from '../npc/npcIdentity'

const VALID = new Set<string>(WAYSTATIONS.map((w) => w.id))

export interface HabitualPlace {
  station: string
  freq: number
}

export const PLACES: Record<string, HabitualPlace> = {
  huolang: { station: 'xigu1', freq: 6 },
  tiejiang: { station: 'guji1', freq: 4 },
  xuanshangpai: { station: 'cun', freq: 7 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): HabitualPlace | null => {
  if (!isNpc(id) || !PLACES[id] || !VALID.has(PLACES[id].station)) return null
  return { ...PLACES[id] }
}

/** 常去之地（副本），未知给 null */
export function placeOf(id: unknown): HabitualPlace | null {
  return find(id)
}

/** 一行可读，未知给空串 */
export function placeLine(id: unknown): string {
  const p = find(id)
  return p ? `${id}常去${p.station}` : ''
}

/** 频次，未知给 0 */
export function placeFreq(id: unknown): number {
  const p = find(id)
  return p ? p.freq : 0
}

/** 是否常去（>=5） */
export function isFrequent(id: unknown): boolean {
  return placeFreq(id) >= 5
}

/** 全部 NPC id */
export function placeIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}
