import { describe, expect, it } from 'vitest'
import { touchHoldCadence } from '../client/ui/touchHold'

describe('touchHoldCadence — 长按连发节奏', () => {
  it('按住按间隔给出第 N 次触发的时刻', () => {
    // 首次立即触发（index 0 = 0），之后每 250ms 一次
    expect(touchHoldCadence(0, 250)).toBe(0)
    expect(touchHoldCadence(1, 250)).toBe(250)
    expect(touchHoldCadence(3, 250)).toBe(750)
  })

  it('到上限后不再触发', () => {
    expect(touchHoldCadence(10, 250, 5)).toBeNull()
    expect(touchHoldCadence(5, 250, 5)).toBeNull()
    expect(touchHoldCadence(4, 250, 5)).toBe(1000)
  })

  it('坏间隔 / 坏 index 返回 null', () => {
    expect(touchHoldCadence(0, 0)).toBeNull()
    expect(touchHoldCadence(0, -1)).toBeNull()
    expect(touchHoldCadence(NaN, 250)).toBeNull()
    expect(touchHoldCadence(1, Infinity)).toBeNull()
  })
})
