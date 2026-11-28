/**
 * NPC 姿态 —— 站着坐着还是忙活着，按 tick 轮转，纯数据。
 *
 * ⚠ 姿态与周期 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from './npcIdentity'

export interface Posture {
  id: string
  text: string
  standing: boolean
}

export const POSTURES: Record<string, Posture[]> = {
  huolang: [
    { id: 'stand', text: '站在摊后', standing: true },
    { id: 'bend', text: '弯腰理货', standing: true },
    { id: 'sit', text: '坐在小凳上', standing: false },
  ],
  tiejiang: [
    { id: 'forge', text: '举锤打铁', standing: true },
    { id: 'sit', text: '坐在炉边歇气', standing: false },
  ],
  xuanshangpai: [
    { id: 'read', text: '站在板前念告示', standing: true },
    { id: 'sit', text: '坐在碑边抄字', standing: false },
  ],
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const safe = (t: number): number =>
  Number.isFinite(t) && t >= 0 && Number.isInteger(t) ? t : 0
const STEP = 1500

const at = (id: unknown, tick: number): Posture | null => {
  if (!isNpc(id) || !POSTURES[id]?.length) return null
  const list = POSTURES[id]
  return list[Math.floor(safe(tick) / STEP) % list.length]
}

/** 当前姿态（副本），未知给 null */
export function postureOf(id: unknown, tick: number): Posture | null {
  const p = at(id, tick)
  return p ? { ...p } : null
}

/** 是否站着，未知给假 */
export function isStanding(id: unknown, tick: number): boolean {
  const p = at(id, tick)
  return p ? p.standing : false
}

/** 姿态条数 */
export function postureCount(id: unknown): number {
  return isNpc(id) && POSTURES[id] ? POSTURES[id].length : 0
}

/** 姿态 id 列表 */
export function postureIds(id: unknown): string[] {
  if (!isNpc(id) || !POSTURES[id]) return []
  return POSTURES[id].map((p) => p.id)
}

/** 一行可读，未知给空串 */
export function postureLine(id: unknown, tick: number): string {
  const p = at(id, tick)
  return p ? `${id}：${p.text}` : ''
}
