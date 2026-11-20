import { describe, it, expect } from 'vitest'
import { TICK_RATE } from '../shared/constants'
import { GATHER_RESPAWN_S } from '../shared/gather'
import { FESTIVAL } from '../shared/festival'
import { WORLD_EVENT_SPELL_S } from '../shared/worldEvent'
import {
  gatherSurgeAt, isGatherSurge, gatherRespawnS, gatherYieldMul, GATHER_SURGE,
} from '../shared/gatherSurge'

const SLOT = TICK_RATE * FESTIVAL.slotS
const FESTIVAL_TICK = SLOT * 4 + SLOT * 0.5       // 山货丰收
const CARAVAN_TICK = TICK_RATE * WORLD_EVENT_SPELL_S + 1000 // 商队过境
const QUIET_TICK = SLOT + SLOT * 0.5              // 空档 + 太平

describe('资源刷新热潮（纯派生）', () => {
  it('坏 tick 不热潮，倍率中性', () => {
    for (const t of [NaN, Infinity, -Infinity, -1]) {
      const s = gatherSurgeAt(t)
      expect(s.active).toBe(false)
      expect(s.respawnMul).toBe(1)
      expect(s.yieldMul).toBe(1)
      expect(isGatherSurge(t)).toBe(false)
    }
  })

  it('山货丰收期间刷新更快、产量更高，且标记为活动来源', () => {
    const s = gatherSurgeAt(FESTIVAL_TICK)
    expect(s.active).toBe(true)
    expect(s.respawnMul).toBeLessThan(1)
    expect(s.yieldMul).toBeGreaterThan(1)
    expect(s.source.length).toBeGreaterThan(0)
    expect(gatherRespawnS(FESTIVAL_TICK)).toBeLessThan(GATHER_RESPAWN_S)
    expect(gatherYieldMul(FESTIVAL_TICK)).toBeGreaterThan(1)
  })

  it('商队过境也触发热潮（复用现有世界事件，不改它的表现层）', () => {
    const s = gatherSurgeAt(CARAVAN_TICK)
    expect(s.active).toBe(true)
    expect(s.respawnMul).toBeLessThan(1)
    expect(s.source).toContain('商队')
  })

  it('空档太平期不热潮，刷新回到基准 45 秒', () => {
    expect(gatherSurgeAt(QUIET_TICK).active).toBe(false)
    expect(gatherRespawnS(QUIET_TICK)).toBe(GATHER_RESPAWN_S)
  })

  it('倍率有界、刷新时间恒正；坏基准退化到 45 秒而非 NaN', () => {
    for (let t = 0; t < SLOT * 6; t += 113) {
      const s = gatherSurgeAt(t)
      expect(Number.isFinite(s.respawnMul)).toBe(true)
      expect(s.respawnMul).toBeGreaterThan(0)
      expect(s.respawnMul).toBeLessThanOrEqual(1)
      expect(s.yieldMul).toBeGreaterThanOrEqual(1)
      expect(gatherRespawnS(t)).toBeGreaterThan(0)
    }
    expect(gatherRespawnS(QUIET_TICK, NaN)).toBe(GATHER_RESPAWN_S)
    expect(gatherRespawnS(QUIET_TICK, -5)).toBe(GATHER_RESPAWN_S)
    expect(gatherRespawnS(QUIET_TICK, 100)).toBe(100)
    expect(GATHER_SURGE.festivalRespawnMul).toBeLessThan(1)
  })
})
