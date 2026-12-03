import { describe, it, expect } from 'vitest'
import {
  worldEventSpawnPhase, SPAWN_PHASE_MUL, spawnPhaseLegend,
} from '../shared/world/worldEventSpawnPhase'
import { DAY_TICKS, CLOCK_PHASES, type ClockPhaseId } from '../shared/world/worldClock'

/** 在某域里找到落入指定相位的第一个 tick（扫一整天即可覆盖四相） */
function tickInPhase(id: string, phase: ClockPhaseId): number {
  for (let t = 0; t < DAY_TICKS; t++) {
    const r = worldEventSpawnPhase(id, t)
    if (r && r.phase === phase) return t
  }
  throw new Error(`no tick for phase ${phase} in ${id}`)
}

describe('worldEventSpawnPhase 昼夜时段刷怪倍率', () => {
  it('四相倍率表：夜最多、白昼最少，全部为有限正数', () => {
    const vals = Object.values(SPAWN_PHASE_MUL)
    for (const v of vals) expect(Number.isFinite(v) && v > 0).toBe(true)
    expect(SPAWN_PHASE_MUL.night).toBeGreaterThan(SPAWN_PHASE_MUL.dusk)
    expect(SPAWN_PHASE_MUL.dusk).toBeGreaterThan(SPAWN_PHASE_MUL.dawn)
    expect(SPAWN_PHASE_MUL.dawn).toBeGreaterThan(SPAWN_PHASE_MUL.day)
  })

  it('夜里的读数带相位名与倍率文案，倍率取自表', () => {
    const t = tickInPhase('zhongzhou', 'night')
    const r = worldEventSpawnPhase('zhongzhou', t)!
    expect(r.phase).toBe('night')
    expect(r.spawnMul).toBe(SPAWN_PHASE_MUL.night)
    expect(r.text).toContain('夜')
    expect(r.text).toContain(`${SPAWN_PHASE_MUL.night}`)
  })

  it('四相都能在一天内被读到，相位名与 CLOCK_PHASES 一致', () => {
    for (const p of CLOCK_PHASES) {
      const r = worldEventSpawnPhase('zhongzhou', tickInPhase('zhongzhou', p.id))!
      expect(r.phase).toBe(p.id)
      expect(r.phaseName).toBe(p.name)
    }
  })

  it('时差生效：同一 tick，东莱与寒漠可能处在不同相位', () => {
    let differs = false
    for (let t = 0; t < DAY_TICKS && !differs; t += 50) {
      const a = worldEventSpawnPhase('donglai', t)!
      const b = worldEventSpawnPhase('beimo', t)!
      if (a.phase !== b.phase) differs = true
    }
    expect(differs).toBe(true)
  })

  it('图例覆盖四相且与倍率表同源', () => {
    const legend = spawnPhaseLegend()
    expect(legend.map((row) => row.phase)).toEqual(CLOCK_PHASES.map((p) => p.id))
    for (const row of legend) expect(row.spawnMul).toBe(SPAWN_PHASE_MUL[row.phase])
  })

  it('坏输入返回 null：未知域、原型链键、非有限或负 tick', () => {
    expect(worldEventSpawnPhase('nowhere', 100)).toBeNull()
    expect(worldEventSpawnPhase('toString', 100)).toBeNull()
    expect(worldEventSpawnPhase('zhongzhou', Number.NaN)).toBeNull()
    expect(worldEventSpawnPhase('zhongzhou', -1)).toBeNull()
  })
})
