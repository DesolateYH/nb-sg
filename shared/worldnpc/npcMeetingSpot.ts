/**
 * NPC 会面地点 —— 想找某人说话该去哪儿，站点从 WAYSTATIONS 守门。
 *
 * ⚠ 地点分配与轮换周期 demo 自创。纯叙事、不进协议存档。
 */
import { WAYSTATIONS } from '../waystation'
import { NPC_PROFILES } from '../npc/npcIdentity'

const VALID = new Set<string>(WAYSTATIONS.map((w) => w.id))

export const MEETING_SPOTS: Record<string, string[]> = {
  huolang: ['cun', 'xigu1'],
  tiejiang: ['cun', 'guji1'],
  xuanshangpai: ['cun', 'guji3'],
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const safeTick = (t: number): number =>
  Number.isFinite(t) && t >= 0 && Number.isInteger(t) ? t : 0
const SPOT_TICKS = 2000

/** 此刻该去哪找他，未知给空串 */
export function meetingOf(id: unknown, tick: number): string {
  if (!isNpc(id) || !MEETING_SPOTS[id]) return ''
  const list = MEETING_SPOTS[id].filter((s) => VALID.has(s))
  if (!list.length) return ''
  return list[Math.floor(safeTick(tick) / SPOT_TICKS) % list.length]
}

/** 全部会面地点（去重副本） */
export function meetingTargets(): string[] {
  const out = new Set<string>()
  for (const list of Object.values(MEETING_SPOTS)) {
    for (const s of list) if (VALID.has(s)) out.add(s)
  }
  return [...out]
}

/** 是否真实会面地点 */
export function isMeetingSpot(v: unknown): boolean {
  return meetingTargets().includes(v as string)
}

/** 会面地点数量 */
export function meetingCount(id: unknown): number {
  return isNpc(id) && MEETING_SPOTS[id] ? MEETING_SPOTS[id].filter((s) => VALID.has(s)).length : 0
}

/** 一行可读，未知给空串 */
export function meetingLine(id: unknown, tick: number): string {
  const spot = meetingOf(id, tick)
  return spot ? `找${id}请到${spot}` : ''
}
