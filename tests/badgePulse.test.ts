import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  badgePulse, badgeUrgency, pulsePeriodOf, pulsePhase, pulseWave,
} from '../client/ui/badgePulse'

/** 红点/角标的脉冲相位与紧急度。纯数据、可在 node 断言；周期与幅度 demo 自创。 */
describe('pulsePhase', () => {
  it('把时间折成 [0,1) 的相位', () => {
    expect(pulsePhase(0, 1000)).toBe(0)
    expect(pulsePhase(250, 1000)).toBeCloseTo(0.25, 6)
    expect(pulsePhase(1000, 1000)).toBe(0)
    expect(pulsePhase(1250, 1000)).toBeCloseTo(0.25, 6)
  })

  it('负时间也能折回合法相位', () => {
    expect(pulsePhase(-250, 1000)).toBeCloseTo(0.75, 6)
  })

  it('周期非正或任一入参非有限时退化为 0', () => {
    expect(pulsePhase(500, 0)).toBe(0)
    expect(pulsePhase(500, -1)).toBe(0)
    expect(pulsePhase(NaN, 1000)).toBe(0)
    expect(pulsePhase(500, Infinity)).toBe(0)
  })
})

describe('pulseWave', () => {
  it('相位 0/1 落在波谷 0，半程落在波峰 1', () => {
    expect(pulseWave(0)).toBeCloseTo(0, 6)
    expect(pulseWave(1)).toBeCloseTo(0, 6)
    expect(pulseWave(0.5)).toBeCloseTo(1, 6)
  })

  it('相位先夹到 [0,1] 再算，结果恒在 [0,1]', () => {
    for (const p of [-2, -0.5, 0, 0.1, 0.3, 0.7, 0.9, 1, 1.5, 3, NaN, Infinity]) {
      const w = pulseWave(p)
      expect(Number.isFinite(w)).toBe(true)
      expect(w).toBeGreaterThanOrEqual(0)
      expect(w).toBeLessThanOrEqual(1)
    }
  })
})

describe('badgeUrgency / pulsePeriodOf', () => {
  it('组队邀请是急的（要人回应），其余待办是缓的', () => {
    expect(badgeUrgency('party')).toBe('urgent')
    expect(badgeUrgency('bounty')).toBe('calm')
    expect(badgeUrgency('craft')).toBe('calm')
    expect(badgeUrgency('bag')).toBe('calm')
    expect(badgeUrgency('unknown')).toBe('calm')
  })

  it('急的周期更短，周期恒为正有限', () => {
    expect(pulsePeriodOf('urgent')).toBeLessThan(pulsePeriodOf('calm'))
    for (const u of ['urgent', 'calm'] as const) {
      expect(Number.isFinite(pulsePeriodOf(u))).toBe(true)
      expect(pulsePeriodOf(u)).toBeGreaterThan(0)
    }
  })
})

describe('badgePulse', () => {
  it('scale 始终 ≥1、alpha 始终在 [0,1]，波峰最大波谷最小', () => {
    const period = pulsePeriodOf('calm')
    const low = badgePulse(0, period)
    const high = badgePulse(period / 2, period)
    expect(low.scale).toBeCloseTo(1, 6)
    expect(high.scale).toBeGreaterThan(low.scale)
    expect(high.alpha).toBeGreaterThan(low.alpha)
    expect(high.alpha).toBeLessThanOrEqual(1)
    expect(low.alpha).toBeGreaterThanOrEqual(0)
  })

  it('时间非有限时仍产出有限的稳定值，不抛错不产 NaN', () => {
    for (const t of [NaN, Infinity, -Infinity]) {
      const p = badgePulse(t, pulsePeriodOf('urgent'))
      expect(Number.isFinite(p.scale)).toBe(true)
      expect(Number.isFinite(p.alpha)).toBe(true)
      expect(p.scale).toBeGreaterThanOrEqual(1)
    }
  })
})

describe('CSS 与纯函数保持一致', () => {
  it('index.html 的脉冲时长等于 pulsePeriodOf 的两个数', () => {
    const html = readFileSync(new URL('../client/index.html', import.meta.url), 'utf8')
    expect(html).toContain(`animation: badgePulse ${pulsePeriodOf('calm')}ms`)
    expect(html).toContain(`animation-duration: ${pulsePeriodOf('urgent')}ms`)
  })
})
