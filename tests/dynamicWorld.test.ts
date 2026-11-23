import { describe, it, expect } from 'vitest'
import { TICK_RATE } from '../shared/constants'
import { FESTIVAL } from '../shared/festival'
import { weatherAt } from '../shared/weather'
import { weatherEffectAt } from '../shared/weatherEffect'
import { lightningAt } from '../shared/lightning'
import { worldBossAt } from '../shared/worldBoss'
import { festivalAt } from '../shared/festival'
import { gatherSurgeAt } from '../shared/gatherSurge'
import { factionZoneAt, factionPowerAt } from '../shared/factionContest'
import { eventBroadcastAt } from '../shared/eventBroadcast'
import { dynamicWorldAt, dynamicWorldSummary } from '../shared/dynamicWorld'

const DOUBLE_EXP_TICK = TICK_RATE * FESTIVAL.slotS * 0.5

describe('动态世界总览（纯派生）', () => {
  it('坏 tick 全部退化成中性：无雷/无 BOSS/无活动/无广播', () => {
    for (const t of [NaN, Infinity, -Infinity]) {
      const w = dynamicWorldAt(t)
      expect(w.weather).toEqual({ moveMul: 1, dmgTakenMul: 1 })
      expect(w.lightning).toBeNull()
      expect(w.boss).toBeNull()
      expect(w.festival).toBeNull()
      expect(w.gather.active).toBe(false)
      expect(w.faction).toBeNull()
      expect(w.factionPower).toEqual({ zones: 0, expMul: 1, dmgMul: 1 })
      expect(w.broadcasts).toEqual([])
    }
  })

  it('每个字段与各自的派生模块逐项一致（入口不另算一套）', () => {
    for (const t of [0, 10, DOUBLE_EXP_TICK, 16200, 40000]) {
      const w = dynamicWorldAt(t, 'bamboo')
      expect(w.weather).toEqual(weatherEffectAt(t))
      expect(w.lightning).toEqual(lightningAt(t))
      expect(w.boss).toEqual(worldBossAt(t))
      expect(w.festival).toEqual(festivalAt(t))
      expect(w.gather).toEqual(gatherSurgeAt(t))
      expect(w.faction).toEqual(factionZoneAt(t, 'bamboo'))
      expect(w.broadcasts).toEqual(eventBroadcastAt(t))
    }
  })

  it('阵营国力取自该带当刻的归属方', () => {
    for (const t of [0, 5000, 12345]) {
      const w = dynamicWorldAt(t, 'ruins')
      const hold = factionZoneAt(t, 'ruins')
      expect(w.factionPower).toEqual(
        hold ? factionPowerAt(t, hold.holder) : { zones: 0, expMul: 1, dmgMul: 1 },
      )
    }
  })

  it('所有数值字段有限，无 NaN 漏进 HUD', () => {
    for (let t = 0; t < 50000; t += 97) {
      const w = dynamicWorldAt(t)
      expect(Number.isFinite(w.weather.moveMul)).toBe(true)
      expect(Number.isFinite(w.weather.dmgTakenMul)).toBe(true)
      expect(Number.isFinite(w.gather.respawnMul)).toBe(true)
      expect(Number.isFinite(w.gather.yieldMul)).toBe(true)
      expect(Number.isFinite(w.factionPower.expMul)).toBe(true)
    }
  })

  it('总览文案非空、确定性，并带出当前天气名', () => {
    const a = dynamicWorldSummary(DOUBLE_EXP_TICK)
    expect(a.length).toBeGreaterThan(0)
    expect(a).toContain(weatherAt(DOUBLE_EXP_TICK).id === 'clear' ? '晴' : '')
    expect(a).toBe(dynamicWorldSummary(DOUBLE_EXP_TICK))
    expect(dynamicWorldSummary(NaN)).toBe('晴')
  })
})
