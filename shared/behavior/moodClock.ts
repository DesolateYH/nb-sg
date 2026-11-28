/**
 * NPC 心情时钟 —— 一天里的心情随 tick 起伏，由档位分值派生。
 *
 * ⚠ 时段与分值 demo 自创（官方无心情时钟）。纯数据、不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface MoodPhase {
  id: string
  label: string
  value: number
  ticks: number
}

export const MOOD_PHASES: readonly MoodPhase[] = [
  { id: 'morning', label: '清爽', value: 1, ticks: 3000 },
  { id: 'noon', label: '精神', value: 2, ticks: 4000 },
  { id: 'evening', label: '平淡', value: 0, ticks: 3000 },
  { id: 'night', label: '困倦', value: -1, ticks: 2000 },
] as const

const DAY = MOOD_PHASES.reduce((s, p) => s + p.ticks, 0)
const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)

const safeTick = (t: number): number =>
  Number.isFinite(t) && t >= 0 && Number.isInteger(t) ? t : 0

const phaseAt = (tick: number): MoodPhase => {
  let t = safeTick(tick) % DAY
  for (const p of MOOD_PHASES) {
    if (t < p.ticks) return p
    t -= p.ticks
  }
  return MOOD_PHASES[MOOD_PHASES.length - 1]
}

/** 心情档 id，未知给空串 */
export function moodAt(id: unknown, tick: number): string {
  return isNpc(id) ? phaseAt(tick).id : ''
}

/** 心情分值，未知给 0 */
export function moodValue(id: unknown, tick: number): number {
  return isNpc(id) ? phaseAt(tick).value : 0
}

/** 两时刻的心情差（后者减前者），未知给 0 */
export function moodSwing(id: unknown, from: number, to: number): number {
  if (!isNpc(id)) return 0
  return moodValue(id, to) - moodValue(id, from)
}

/** 是否处在正分心情 */
export function isCheerful(id: unknown, tick: number): boolean {
  return moodValue(id, tick) > 0
}

/** 一行可读，未知给空串 */
export function moodClockLine(id: unknown, tick: number): string {
  if (!isNpc(id)) return ''
  const phase = phaseAt(tick)
  return `心绪：${phase.label}（${phase.value >= 0 ? '+' : ''}${phase.value}）`
}
