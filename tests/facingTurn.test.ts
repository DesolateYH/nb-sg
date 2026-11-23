import { describe, expect, it } from 'vitest'
import { angleDelta, normalizeAngle, turnToward } from '../client/render/facingTurn'

describe('facingTurn 朝向平滑', () => {
  it('把任意角度归一到 [-PI, PI)', () => {
    expect(normalizeAngle(0)).toBe(0)
    expect(normalizeAngle(Math.PI * 2)).toBeCloseTo(0, 10)
    expect(normalizeAngle(Math.PI * 3)).toBeCloseTo(-Math.PI, 10)
    expect(normalizeAngle(-Math.PI * 2 - 1)).toBeCloseTo(-1, 10)
  })

  it('最短弧差跨过 ±PI 边界时走小的一侧', () => {
    expect(angleDelta(Math.PI - 0.1, -Math.PI + 0.1)).toBeCloseTo(0.2, 10)
    expect(angleDelta(-Math.PI + 0.1, Math.PI - 0.1)).toBeCloseTo(-0.2, 10)
  })

  it('一般方向的差值就是普通相减', () => {
    expect(angleDelta(0, Math.PI / 2)).toBeCloseTo(Math.PI / 2, 10)
    expect(angleDelta(1, 0.4)).toBeCloseTo(-0.6, 10)
  })

  it('按最大步长限速转向，不越过目标', () => {
    expect(turnToward(0, Math.PI / 2, 0.1)).toBeCloseTo(0.1, 10)
    expect(turnToward(0, Math.PI / 2, 10)).toBeCloseTo(Math.PI / 2, 10)
    expect(turnToward(0, 0.5, 10)).toBeCloseTo(0.5, 10)
  })

  it('跨 ±PI 时也走最短弧限速', () => {
    expect(turnToward(Math.PI - 0.1, -Math.PI + 0.1, 0.05))
      .toBeCloseTo(Math.PI - 0.05, 10)
  })

  it('步长为 0 或负数时不转向', () => {
    expect(turnToward(1, 2, 0)).toBeCloseTo(1, 10)
    expect(turnToward(1, 2, -1)).toBeCloseTo(1, 10)
  })

  it('坏输入退回当前朝向，坏当前朝向归零', () => {
    expect(turnToward(1, NaN, 0.1)).toBeCloseTo(1, 10)
    expect(turnToward(NaN, 1, 0.1)).toBeCloseTo(0.1, 10)
    expect(turnToward(1, 2, NaN)).toBeCloseTo(1, 10)
    expect(normalizeAngle(Infinity)).toBe(0)
    expect(angleDelta(0, Infinity)).toBe(0)
  })
})
