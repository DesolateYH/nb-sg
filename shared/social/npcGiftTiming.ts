/**
 * NPC 赠礼时机 —— 什么时候送东西最讨喜，纯数据。
 *
 * ⚠ 时段与文案 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface GiftTiming {
  text: string
  best: number
  span: number
}

export const TIMINGS: Record<string, GiftTiming> = {
  huolang: { text: '刚开摊时送最开心。', best: 0, span: 2000 },
  tiejiang: { text: '炉火烧旺了再送。', best: 3000, span: 3000 },
  xuanshangpai: { text: '换告示时送来正好。', best: 5000, span: 2500 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): GiftTiming | null => {
  if (!isNpc(id) || !TIMINGS[id]) return null
  return { ...TIMINGS[id] }
}
const clean = (v: number): number =>
  Number.isFinite(v) && v >= 0 && Number.isInteger(v) ? v : -1

/** 赠礼时机（副本），未知给 null */
export function timingOf(id: unknown): GiftTiming | null {
  return find(id)
}

/** 最佳起始 tick，未知给 0 */
export function bestTime(id: unknown): number {
  const t = find(id)
  return t ? t.best : 0
}

/** 是否在好时机 */
export function isGoodTime(id: unknown, tick: number): boolean {
  const t = find(id)
  if (!t) return false
  const now = clean(tick)
  return now >= 0 && now >= t.best && now < t.best + t.span
}

/** 好时机时的提示，否则空串 */
export function giftAt(id: unknown, tick: number): string {
  const t = find(id)
  return t && isGoodTime(id, tick) ? t.text : ''
}

/** 全部 NPC id */
export function timingIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}
