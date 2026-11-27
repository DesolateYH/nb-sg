/**
 * NPC 在场离场 —— 一个周期内到岗 / 离岗分段，由 tick 现算。
 *
 * ⚠ 周期 12000 tick 与各段缘由 demo 自创。纯叙事、不进协议存档，
 * 两端现算同值；不改变真实位置。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface PresenceSegment {
  present: boolean
  ticks: number
  reason: string
}

export const PRESENCE_CYCLE: readonly PresenceSegment[] = [
  { present: true, ticks: 6000, reason: '在摊上，见谁路过都招呼。' },
  { present: false, ticks: 3000, reason: '出门进货，摊上暂时没人。' },
  { present: true, ticks: 3000, reason: '回来理货，话比平时少。' },
] as const

const CYCLE = PRESENCE_CYCLE.reduce((s, x) => s + x.ticks, 0)
const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)

const safeTick = (t: number): number =>
  Number.isFinite(t) && t >= 0 && Number.isInteger(t) ? t : 0

const segAt = (tick: number): PresenceSegment => {
  let t = safeTick(tick) % CYCLE
  for (const seg of PRESENCE_CYCLE) {
    if (t < seg.ticks) return seg
    t -= seg.ticks
  }
  return PRESENCE_CYCLE[PRESENCE_CYCLE.length - 1]
}

/** 该 NPC 此刻的在场状态（副本），未知给 null */
export function presenceOf(id: unknown, tick: number): { present: boolean; reason: string } | null {
  if (!isNpc(id)) return null
  const seg = segAt(tick)
  return { present: seg.present, reason: seg.reason }
}

/** 是否在场 */
export function isPresent(id: unknown, tick: number): boolean {
  const p = presenceOf(id, tick)
  return p !== null && p.present
}

/** 离场缘由（在场也给在岗说明） */
export function presenceReason(id: unknown, tick: number): string {
  const p = presenceOf(id, tick)
  return p ? p.reason : ''
}

/** 从 tick 起下一次到场的时刻（含当前） */
export function nextPresentTick(id: unknown, tick: number): number {
  if (!isNpc(id)) return 0
  const start = safeTick(tick)
  for (let d = 0; d < CYCLE; d++) {
    if (isPresent(id, start + d)) return start + d
  }
  return start
}

/** 一行可读，未知给空串 */
export function presenceLine(id: unknown, tick: number): string {
  if (!isNpc(id)) return ''
  const name = NPC_PROFILES.find((p) => p.id === id)!.name
  const p = presenceOf(id, tick)!
  return `${name}：${p.present ? '在场' : '不在'}，${p.reason}`
}
