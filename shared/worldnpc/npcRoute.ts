/**
 * NPC 巡逻路线 —— 每人在几座驿站间按 tick 依次走，站点从 WAYSTATIONS 守门。
 *
 * ⚠ 路线与步时 demo 自创。纯叙事、不进协议存档。
 */
import { WAYSTATIONS } from '../waystation'
import { NPC_PROFILES } from '../npc/npcIdentity'

const VALID = new Set<string>(WAYSTATIONS.map((w) => w.id))

export const ROUTES: Record<string, string[]> = {
  huolang: ['cun', 'xigu1', 'xigu2', 'cun'],
  tiejiang: ['cun', 'guji1', 'guji2', 'cun'],
  xuanshangpai: ['cun', 'guji3', 'xigu3', 'cun'],
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const STEP_TICKS = 1500
const safeTick = (t: number): number =>
  Number.isFinite(t) && t >= 0 && Number.isInteger(t) ? t : 0

/** 路线站点（副本），未知给空数组 */
export function routeStops(id: unknown): string[] {
  if (!isNpc(id) || !ROUTES[id]) return []
  return ROUTES[id].filter((s) => VALID.has(s)).slice()
}

/** 路线定义的别名（副本） */
export function routeOf(id: unknown): string[] | null {
  if (!isNpc(id) || !ROUTES[id]) return null
  return routeStops(id)
}

/** 此刻走到哪一站 */
export function routeStep(id: unknown, tick: number): string {
  const stops = routeStops(id)
  if (!stops.length) return ''
  return stops[Math.floor(safeTick(tick) / STEP_TICKS) % stops.length]
}

/** 路线进度 0..1 */
export function routeProgress(id: unknown, tick: number): number {
  const stops = routeStops(id)
  if (!stops.length) return 0
  const cycle = stops.length * STEP_TICKS
  return (safeTick(tick) % cycle) / cycle
}

/** 一行可读，未知给空串 */
export function routeLine(id: unknown, tick: number): string {
  const stop = routeStep(id, tick)
  return stop ? `${id}巡到${stop}` : ''
}
