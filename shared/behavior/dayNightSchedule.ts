/**
 * NPC 昼夜作息 —— 一天四相，每人每相一句在做什么，由 tick 现算。
 *
 * ⚠ 时相长度（合计 12000 tick）与活动文案 demo 自创（官方无作息数据）。
 * 纯叙事，不改变实际位置，两端现算同值，不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface DayPhase {
  id: string
  label: string
  start: number
  ticks: number
}

export const PHASES: readonly DayPhase[] = [
  { id: 'dawn', label: '清晨', start: 0, ticks: 2000 },
  { id: 'day', label: '白昼', start: 2000, ticks: 4000 },
  { id: 'dusk', label: '黄昏', start: 6000, ticks: 2000 },
  { id: 'night', label: '深夜', start: 8000, ticks: 4000 },
] as const

const DAY = PHASES.reduce((s, p) => s + p.ticks, 0)
const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)

const safeTick = (t: number): number =>
  Number.isFinite(t) && t >= 0 && Number.isInteger(t) ? t : 0

/** tick 落在哪个时相；未知 NPC 给空串 */
export function phaseOf(id: unknown, tick: number): string {
  if (!isNpc(id)) return ''
  const t = safeTick(tick) % DAY
  for (const p of PHASES) if (t >= p.start && t < p.start + p.ticks) return p.id
  return PHASES[PHASES.length - 1].id
}

/** 该 NPC 此刻在做什么 */
export function activityOf(id: unknown, tick: number): string {
  const phase = phaseOf(id, tick)
  if (!phase) return ''
  const name = NPC_PROFILES.find((p) => p.id === id)!.name
  const act: Record<string, string> = {
    dawn: '开门营业', day: '忙着手里的活', dusk: '收拾准备收工', night: '歇下了',
  }
  return `${name}${act[phase]}。`
}

/** 一天的总 tick 数；未知 NPC 给 0 */
export function phaseLength(id: unknown): number {
  return isNpc(id) ? DAY : 0
}

/** 是否白昼两相（清晨 / 白昼） */
export function isActiveAt(id: unknown, tick: number): boolean {
  const phase = phaseOf(id, tick)
  return phase === 'dawn' || phase === 'day'
}

/** 一行可读，未知给空串 */
export function dayNightLine(id: unknown, tick: number): string {
  const phase = phaseOf(id, tick)
  if (!phase) return ''
  const label = PHASES.find((p) => p.id === phase)!.label
  return `${label}：${activityOf(id, tick)}`
}
