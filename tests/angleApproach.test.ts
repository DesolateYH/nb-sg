import { describe, it, expect } from 'vitest'

/**
 * 本地角色朝向的转向平滑：快照里的 facing 每 tick 到一次，直接拿来画会跳。
 * 按最大角速度逼近目标，是动作游戏里最基本的转向手感。
 */
import { angleApproach, normalizeAngle } from '../client/render/angle'

describe('angleApproach', () => {
  it('按最大步幅逼近，不越过目标', () => {
    expect(angleApproach(0, 1, 0.1)).toBeCloseTo(0.1, 6)
    expect(angleApproach(0, 1, 2)).toBeCloseTo(1, 6)
    expect(angleApproach(0, -1, 0.1)).toBeCloseTo(-0.1, 6)
  })

  it('跨 ±π 时走短边，方向正确', () => {
    const a = angleApproach(Math.PI - 0.05, -Math.PI + 0.05, 0.5)
    // 从 π-0.05 朝 -π+0.05 转，短边是 +0.1，结果折回 -π 附近
    expect(Math.cos(a)).toBeCloseTo(-1, 2)
    expect(normalizeAngle(a)).toBeCloseTo(-Math.PI + 0.05, 5)
  })

  it('已经在目标上就不动', () => {
    expect(angleApproach(1, 1, 0.5)).toBeCloseTo(1, 6)
  })

  it('坏输入退成有限角度', () => {
    for (const cur of [NaN, Infinity]) {
      expect(Number.isFinite(angleApproach(cur, 1, 0.5))).toBe(true)
    }
    for (const target of [NaN, Infinity]) {
      expect(Number.isFinite(angleApproach(0, target, 0.5))).toBe(true)
    }
    expect(angleApproach(0, 1, NaN)).toBe(0)
    expect(angleApproach(0, 1, -1)).toBe(0)
  })

  it('多帧连续转向最终收敛到目标', () => {
    let a = 0
    for (let i = 0; i < 100; i++) a = angleApproach(a, 2.5, 0.1)
    expect(a).toBeCloseTo(2.5, 6)
  })
})
