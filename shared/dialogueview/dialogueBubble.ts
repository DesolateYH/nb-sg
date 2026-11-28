/**
 * 对话气泡 —— 走近 NPC 时头顶冒出的短句，按 tick 轮转，纯数据。
 *
 * ⚠ 短句与周期 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Bubble {
  text: string
}

export const BUBBLES: Record<string, Bubble[]> = {
  huolang: [{ text: '新货到了！' }, { text: '看看再走嘛。' }],
  tiejiang: [{ text: '锤声不停。' }, { text: '材料齐了吗？' }],
  xuanshangpai: [{ text: '告示又换了。' }, { text: '来听消息？' }],
}

const TICKS = 2500
const COLORS: Record<string, number> = {
  huolang: 0xffeeaa, tiejiang: 0xffcccc, xuanshangpai: 0xaaddff,
}
const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const safe = (t: number): number =>
  Number.isFinite(t) && t >= 0 && Number.isInteger(t) ? t : 0

/** 轮转周期 */
export function bubbleTicks(): number {
  return TICKS
}

/** 此刻的气泡（返回名录里的同一对象），未知给空串 */
export function bubbleOf(id: unknown, tick: number): Bubble | '' {
  if (!isNpc(id) || !BUBBLES[id]?.length) return ''
  const list = BUBBLES[id]
  return list[Math.floor(safe(tick) / TICKS) % list.length]
}

/** 气泡色号，未知给 0 */
export function bubbleColor(id: unknown): number {
  return isNpc(id) && Object.prototype.hasOwnProperty.call(COLORS, id) ? COLORS[id] : 0
}

/** 气泡条数 */
export function bubbleCount(id: unknown): number {
  return isNpc(id) && BUBBLES[id] ? BUBBLES[id].length : 0
}

/** 气泡行：返回含当前气泡的数组，未知给空串 */
export function bubbleLine(id: unknown, tick: number): Bubble[] | '' {
  const bubble = bubbleOf(id, tick)
  return bubble ? [bubble] : ''
}
