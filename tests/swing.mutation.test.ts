import { describe, expect, it } from 'vitest'
import {
  SWING_MS, SWING_RISE, shouldRestartStrike, swingAt, swingInfoAt,
} from '../client/render/swing'

describe('swing 变异硬化：非法时长与起手比例退化为默认值', () => {
  it('时长为 0、负数、Infinity 都退化为默认时长', () => {
    const base = swingAt(100, 0)
    expect(swingAt(100, 0, 0)).toBe(base)
    expect(swingAt(100, 0, -300)).toBe(base)
    expect(swingAt(100, 0, Infinity)).toBe(base)
    expect(swingInfoAt(100, 0, 0)).toEqual(swingInfoAt(100, 0))
    expect(swingInfoAt(100, 0, Infinity)).toEqual(swingInfoAt(100, 0))
  })

  it('起手比例不在开区间 (0,1) 内时退化为默认比例', () => {
    const base = swingAt(150, 0)
    for (const rise of [0, 1, -1, 2]) {
      expect(swingAt(150, 0, SWING_MS, rise), `rise=${rise}`).toBe(base)
      expect(swingInfoAt(150, 0, SWING_MS, rise), `rise=${rise}`).toEqual(swingInfoAt(150, 0))
    }
  })

  it('合法的自定义起手比例按原样生效（峰值落在它的位置）', () => {
    // u = 0.5 恰好等于 rise：起手结束的那一刻就是峰值 1
    expect(swingAt(150, 0, SWING_MS, 0.5)).toBe(1)
  })
})

describe('swing 变异硬化：重入闸的边界', () => {
  it('刚出手（u == 0）时不允许重入', () => {
    expect(shouldRestartStrike(100, 100)).toBe(false)
  })

  it('恰好走到起手末端（u == SWING_RISE）时允许重入', () => {
    // 84 / 300 与 SWING_RISE 的浮点值精确相等，正好是过峰的那一刻
    expect(84 / SWING_MS).toBe(SWING_RISE)
    expect(shouldRestartStrike(84, 0)).toBe(true)
  })
})
