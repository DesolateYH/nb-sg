/**
 * 昼夜时段的刷怪倍率 —— 每域按本地钟点的晨昏相位，给出一句「此刻刷怪几成」的读数。
 *
 * 为什么要做：全域时钟（worldClock）已给出各域的拂晓/白昼/黄昏/夜，但九域的怪还没有
 * 任何随时段变化的感觉。这里只做派生：相位从 tick 与域时差现算，倍率查一张固定表，
 * 两端同 tick 同值，不进协议、不进存档，也不改既有刷怪判定本身。
 *
 * ⚠ 四相倍率与文案口径全部是 demo 自创（官方没有九域昼夜刷怪体系）。
 */
import { clockPhaseAt, CLOCK_PHASES, type ClockPhaseId } from './worldClock'
import { provinceCell } from './worldBounds'

/** 四相刷怪倍率：夜最密、白昼最疏。demo 自创。 */
export const SPAWN_PHASE_MUL: Readonly<Record<ClockPhaseId, number>> = Object.freeze({
  dawn: 1,
  day: 0.8,
  dusk: 1.2,
  night: 1.5,
})

export interface WorldEventSpawnPhase {
  province: string
  phase: ClockPhaseId
  phaseName: string
  spawnMul: number
  text: string
}

/**
 * 某域此刻的刷怪相位与倍率。域键未知（含原型链键）、tick 非有限/负数时返回 null。
 */
export function worldEventSpawnPhase(province: string, tick: number): WorldEventSpawnPhase | null {
  if (typeof province !== 'string' || !provinceCell(province)) return null
  const reading = clockPhaseAt(tick, province)
  if (!reading.valid) return null
  const { id, name } = reading.phase
  const spawnMul = SPAWN_PHASE_MUL[id]
  return {
    province,
    phase: id,
    phaseName: name,
    spawnMul,
    text: `${name} · 刷怪 ×${spawnMul}`,
  }
}

export interface SpawnPhaseLegendRow {
  phase: ClockPhaseId
  phaseName: string
  spawnMul: number
}

/** 图例：按晨昏表顺序列出四相倍率，与 SPAWN_PHASE_MUL 同源 */
export function spawnPhaseLegend(): SpawnPhaseLegendRow[] {
  return CLOCK_PHASES.map((p) => ({
    phase: p.id,
    phaseName: p.name,
    spawnMul: SPAWN_PHASE_MUL[p.id],
  }))
}
