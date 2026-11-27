/**
 * 对话手势 —— NPC 说话时的小动作，按 tick 轮转，纯数据。
 *
 * ⚠ 手势与强度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Gesture {
  id: string
  text: string
  intensity: number
}

export const GESTURES: Record<string, Gesture[]> = {
  huolang: [
    { id: 'wave', text: '抬手招呼', intensity: 2 },
    { id: 'count', text: '屈指数货', intensity: 1 },
  ],
  tiejiang: [
    { id: 'hammer', text: '挥了挥锤子', intensity: 3 },
    { id: 'wipe', text: '抹了把汗', intensity: 1 },
  ],
  xuanshangpai: [
    { id: 'point', text: '指向木牌', intensity: 2 },
    { id: 'nod', text: '连连点头', intensity: 1 },
  ],
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const safe = (t: number): number =>
  Number.isFinite(t) && t >= 0 && Number.isInteger(t) ? t : 0
const STEP = 2000

const at = (id: unknown, tick: number): Gesture | null => {
  if (!isNpc(id) || !GESTURES[id]?.length) return null
  const list = GESTURES[id]
  return list[Math.floor(safe(tick) / STEP) % list.length]
}

/** 此刻的手势（副本），未知给 null */
export function gestureOf(id: unknown, tick: number): Gesture | null {
  const g = at(id, tick)
  return g ? { ...g } : null
}

/** 手势强度，未知给 0 */
export function gestureIntensity(id: unknown, tick: number): number {
  const g = at(id, tick)
  return g ? g.intensity : 0
}

/** 手势数 */
export function gestureCount(id: unknown): number {
  return isNpc(id) && GESTURES[id] ? GESTURES[id].length : 0
}

/** 手势 id 列表 */
export function gestureIds(id: unknown): string[] {
  if (!isNpc(id) || !GESTURES[id]) return []
  return GESTURES[id].map((g) => g.id)
}

/** 一行可读，未知给空串 */
export function gestureLine(id: unknown, tick: number): string {
  const g = at(id, tick)
  return g ? `${id}：${g.text}` : ''
}
