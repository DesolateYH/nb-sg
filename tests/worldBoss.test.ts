import { describe, it, expect } from 'vitest'
import { MAP_H, MAP_W, TICK_RATE } from '../shared/constants'
import { MOB_SPAWNS } from '../shared/mobs'
import { worldBossAt, isWorldBossTime, WORLD_BOSS } from '../shared/worldBoss'

const PERIOD = TICK_RATE * WORLD_BOSS.cycleS
const ELITE_IDS = MOB_SPAWNS.filter((s) => s.elite).map((s) => s.id)

describe('世界 BOSS 时刻表（纯派生）', () => {
  it('坏 tick 不崩、不产出非法 BOSS', () => {
    for (const t of [NaN, Infinity, -Infinity]) {
      expect(worldBossAt(t)).toBeNull()
      expect(isWorldBossTime(t)).toBe(false)
    }
  })

  it('BOSS 只在有窗口的时刻出现，且窗口远短于一轮', () => {
    let active = 0
    for (let c = 0; c < 12; c++) {
      for (let t = c * PERIOD; t < (c + 1) * PERIOD; t += TICK_RATE) {
        if (isWorldBossTime(t)) active++
      }
    }
    expect(active).toBeGreaterThan(0)
    expect(active).toBeLessThan(12 * WORLD_BOSS.cycleS / 2)
  })

  it('活跃时拿到合法精英刷新点、坐标在图内、倍率为正', () => {
    const b = worldBossAt(0)
    expect(b).not.toBeNull()
    if (!b) return
    expect(ELITE_IDS).toContain(b.spawnId)
    expect(Number.isFinite(b.x)).toBe(true)
    expect(Number.isFinite(b.y)).toBe(true)
    expect(b.x).toBeGreaterThan(0)
    expect(b.x).toBeLessThan(MAP_W)
    expect(b.y).toBeGreaterThan(0)
    expect(b.y).toBeLessThan(MAP_H)
    expect(b.hpMul).toBeGreaterThan(1)
    expect(b.expMul).toBeGreaterThan(1)
    expect(b.dropRolls).toBeGreaterThanOrEqual(1)
    expect(Number.isInteger(b.dropRolls)).toBe(true)
    expect(b.id).toMatch(/^boss-\d+-/)
    expect(b.name.length).toBeGreaterThan(0)
  })

  it('多个周期轮换过不同的精英，不是永远同一只', () => {
    const seen = new Set<string>()
    for (let c = 0; c < 12; c += 2) {
      const b = worldBossAt(c * PERIOD)
      if (b) seen.add(b.spawnId)
    }
    expect(seen.size).toBeGreaterThanOrEqual(4)
  })

  it('同一窗口内 BOSS 完全一致，两端同值', () => {
    const a = worldBossAt(0)
    for (let t = 1; t < TICK_RATE * WORLD_BOSS.activeS; t += 37) {
      expect(worldBossAt(t)).toEqual(a)
    }
  })
})
