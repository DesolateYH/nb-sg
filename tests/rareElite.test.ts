import { describe, it, expect } from 'vitest'
import { TICK_RATE } from '../shared/constants'
import { MOB_SPAWNS } from '../shared/mobs'
import {
  RARE_ELITE_CYCLE_S, rareEliteAt, rareEliteIdAt, isRareElite, rareEliteName,
} from '../shared/rareElite'

const ELITE_IDS = MOB_SPAWNS.filter((s) => s.elite).map((s) => s.id)
const PERIOD = TICK_RATE * RARE_ELITE_CYCLE_S

describe('稀有精英轮换', () => {
  it('每个轮换周期只亮一只，且总是六只守关精英之一', () => {
    for (let k = 0; k < 12; k++) {
      const r = rareEliteAt(k * PERIOD)
      expect(r).not.toBeNull()
      expect(ELITE_IDS).toContain(r!.spawnId)
    }
  })

  it('逐周期轮换到不同的精英 —— 不会总是同一只', () => {
    const seen = new Set<string>()
    for (let k = 0; k < 12; k++) seen.add(rareEliteIdAt(k * PERIOD)!)
    expect(seen.size).toBeGreaterThan(1)
  })

  it('同一周期内是哪一只恒定 —— 从 tick 现算，两端同值', () => {
    const base = 5 * PERIOD
    for (let d = 0; d < PERIOD; d += 37) {
      expect(rareEliteIdAt(base + d)).toBe(rareEliteIdAt(base))
    }
  })

  it('稀有精英有名字，名字随这只精英走', () => {
    const r = rareEliteAt(0)!
    expect(r.name.length).toBeGreaterThan(0)
    expect(rareEliteName(r.spawnId)).toBe(r.name)
  })

  it('isRareElite 与 rareEliteIdAt 一致，未知 id 为 false', () => {
    const id = rareEliteIdAt(0)!
    expect(isRareElite(0, id)).toBe(true)
    expect(isRareElite(0, 'nope')).toBe(false)
    expect(isRareElite(0, 'toString')).toBe(false)
  })

  it('非有限/负 tick 也给出一只合法精英，不抛不产 null 名字', () => {
    for (const bad of [NaN, Infinity, -Infinity, -1, -999999]) {
      const r = rareEliteAt(bad)
      expect(r).not.toBeNull()
      expect(ELITE_IDS).toContain(r!.spawnId)
      expect(r!.name.length).toBeGreaterThan(0)
    }
  })
})
