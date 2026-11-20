import { describe, expect, it } from 'vitest'
import { accelerateToward } from '../shared/moveDynamics'

describe('accelerateToward — 速度渐变', () => {
  it('起步按加速度逐步提速，不瞬间到顶', () => {
    expect(accelerateToward(0, 100, 0.1, 200, 800)).toBeCloseTo(20, 6)
    expect(accelerateToward(20, 100, 0.1, 200, 800)).toBeCloseTo(40, 6)
  })

  it('减速用更快的 decel，急停更跟手', () => {
    expect(accelerateToward(100, 0, 0.1, 200, 800)).toBeCloseTo(20, 6)
  })

  it('一步就够时直接到目标，不过冲', () => {
    expect(accelerateToward(95, 100, 0.1, 200, 800)).toBe(100)
    expect(accelerateToward(5, 0, 0.1, 200, 800)).toBe(0)
  })

  it('目标等于当前值时不动', () => {
    expect(accelerateToward(30, 30, 0.016, 200, 800)).toBe(30)
  })

  it('零 dt 不动', () => {
    expect(accelerateToward(10, 100, 0, 200, 800)).toBe(10)
  })

  it('非有限输入退到当前值（或 0）', () => {
    expect(accelerateToward(10, NaN, 0.1, 200, 800)).toBe(10)
    expect(accelerateToward(NaN, 10, 0.1, 200, 800)).toBe(0)
    expect(accelerateToward(10, 100, NaN, 200, 800)).toBe(10)
    expect(accelerateToward(10, 100, 0.1, NaN, 800)).toBe(10)
  })

  it('非正加速度视为瞬时到位，不卡住', () => {
    expect(accelerateToward(0, 100, 0.1, 0, 0)).toBe(100)
    expect(accelerateToward(100, 0, 0.1, -1, -1)).toBe(0)
  })
})
