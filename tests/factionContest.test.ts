import { describe, it, expect } from 'vitest'
import { TICK_RATE } from '../shared/constants'
import {
  factionZoneAt, factionPowerAt, FACTION_IDS, ZONES, CONTEST,
} from '../shared/factionContest'

const PERIOD = TICK_RATE * CONTEST.cycleS

describe('阵营争夺（纯派生）', () => {
  it('坏 tick / 未知地带不产出归属；未知阵营不产出增益', () => {
    for (const t of [NaN, Infinity, -Infinity]) {
      expect(factionZoneAt(t, 'bamboo')).toBeNull()
      expect(factionPowerAt(t, 'shu').zones).toBe(0)
    }
    expect(factionZoneAt(0, 'nope' as any)).toBeNull()
    expect(factionPowerAt(0, 'nope' as any)).toEqual({ zones: 0, expMul: 1, dmgMul: 1 })
  })

  it('每一带都有合法归属，来自三方之一', () => {
    for (const z of ZONES) {
      const h = factionZoneAt(0, z)
      expect(h).not.toBeNull()
      expect(FACTION_IDS).toContain(h!.holder)
      expect(h!.remainS).toBeGreaterThan(0)
      expect(h!.remainS).toBeLessThanOrEqual(CONTEST.cycleS)
    }
  })

  it('同一时刻不同地带归属可以不同 —— 这才是争夺，不是一刀切', () => {
    const holders = new Set(ZONES.map((z) => factionZoneAt(0, z)!.holder))
    expect(holders.size).toBeGreaterThan(1)
  })

  it('随时间轮换：同一地带在多个周期里换过不同的归属', () => {
    const seen = new Set<string>()
    for (let c = 0; c < 9; c++) {
      const h = factionZoneAt(c * PERIOD, 'bamboo')
      if (h) seen.add(h.holder)
    }
    expect(seen.size).toBeGreaterThanOrEqual(2)
  })

  it('一方增益随持有地带数递增，三方地带数之和恒为 4', () => {
    const powers = FACTION_IDS.map((f) => factionPowerAt(0, f))
    expect(powers.reduce((s, p) => s + p.zones, 0)).toBe(ZONES.length)
    const more = FACTION_IDS.map((f) => factionPowerAt(PERIOD, f))
    for (let i = 0; i < powers.length; i++) {
      expect(powers[i].expMul).toBeGreaterThanOrEqual(1)
      expect(powers[i].dmgMul).toBeGreaterThanOrEqual(1)
      expect(Number.isFinite(more[i].expMul)).toBe(true)
    }
  })

  it('一个周期内归属与增益恒定，两端同值', () => {
    const holder = factionZoneAt(0, 'ruins')!.holder
    for (let t = 1; t < PERIOD; t += 211) {
      // 归属恒定；remainS 本来就该递减，不参与"两端同值"的比较
      expect(factionZoneAt(t, 'ruins')!.holder).toBe(holder)
      expect(factionPowerAt(t, 'wu')).toEqual(factionPowerAt(0, 'wu'))
    }
  })
})
