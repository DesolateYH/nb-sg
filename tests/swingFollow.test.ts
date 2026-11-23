import { describe, it, expect } from 'vitest'

/**
 * 出招的起手 / 收招不是同一条路：起手把武器送出去，收招要有一段跟随，
 * 否则就是原路返回，读起来像机械臂。纯函数，demo 自创表现参数。
 */
import { swingAt, swingInfoAt, weaponAngle } from '../client/render/swing'

const REST = 0.7
const SWEEP = 0.95
const FOLLOW = 0.28

describe('swingInfoAt', () => {
  it('起手段报 rise，收招段报 fall，区间外无阶段', () => {
    expect(swingInfoAt(1000, 1000, 300, 0.28).phase).toBeNull()
    expect(swingInfoAt(1030, 1000, 300, 0.28).phase).toBe('rise')
    expect(swingInfoAt(1084, 1000, 300, 0.28).phase).toBe('fall')
    expect(swingInfoAt(1300, 1000, 300, 0.28).phase).toBeNull()
  })

  it('amount 与 swingAt 一致', () => {
    for (const t of [0, 30, 84, 150, 299, 300]) {
      expect(swingInfoAt(1000 + t, 1000, 300, 0.28).amount)
        .toBeCloseTo(swingAt(1000 + t, 1000, 300, 0.28), 6)
    }
  })
})

describe('weaponAngle', () => {
  it('同一挥击进度下，收招与起手的武器角度不同', () => {
    for (const s of [0.25, 0.5, 0.75]) {
      expect(weaponAngle(s, 'rise', REST, SWEEP, FOLLOW))
        .not.toBeCloseTo(weaponAngle(s, 'fall', REST, SWEEP, FOLLOW), 6)
    }
  })

  it('两端仍然接得上：静止位与峰值位两条路相同', () => {
    expect(weaponAngle(0, 'rise', REST, SWEEP, FOLLOW)).toBeCloseTo(REST, 6)
    expect(weaponAngle(0, 'fall', REST, SWEEP, FOLLOW)).toBeCloseTo(REST, 6)
    expect(weaponAngle(1, 'rise', REST, SWEEP, FOLLOW)).toBeCloseTo(REST - SWEEP, 6)
    expect(weaponAngle(1, 'fall', REST, SWEEP, FOLLOW)).toBeCloseTo(REST - SWEEP, 6)
  })

  it('跟随动作朝同一侧甩出去，不会反向', () => {
    expect(weaponAngle(0.5, 'fall', REST, SWEEP, FOLLOW))
      .toBeLessThan(weaponAngle(0.5, 'rise', REST, SWEEP, FOLLOW))
  })

  it('坏输入不产出 NaN', () => {
    for (const s of [NaN, Infinity, -1, 2]) {
      for (const phase of ['rise', 'fall', null] as const) {
        expect(Number.isFinite(weaponAngle(s, phase, REST, SWEEP, FOLLOW))).toBe(true)
      }
    }
    expect(Number.isFinite(weaponAngle(0.5, 'fall', NaN, NaN, NaN))).toBe(true)
  })
})
