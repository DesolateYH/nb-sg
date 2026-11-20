import { describe, expect, it } from 'vitest'
import { dampStep } from '../client/render/cameraRig'

/**
 * 镜头跟随的纯数据层。测试环境是 node，Phaser/相机对象进不来，
 * 所以跟随数学全部抽成这里的纯函数，画法交给 scripts/shot.mjs 与代码审查。
 */
describe('dampStep — 帧率无关的指数阻尼跟随', () => {
  it('dt 为 0 时停在原地', () => {
    expect(dampStep(10, 100, 9, 0)).toBe(10)
  })

  it('lambda 为 0 时不跟随', () => {
    expect(dampStep(10, 100, 0, 0.016)).toBe(10)
  })

  it('单步按 1-exp(-lambda*dt) 的比例逼近目标', () => {
    const got = dampStep(0, 100, 10, 0.1)
    expect(got).toBeCloseTo(100 * (1 - Math.exp(-1)), 6)
  })

  it('多帧小步与一帧大步收敛到同一位置（与帧率无关）', () => {
    let small = 0
    for (let i = 0; i < 60; i++) small = dampStep(small, 200, 8, 1 / 60)
    const big = dampStep(0, 200, 8, 1)
    expect(small).toBeCloseTo(big, 6)
  })

  it('永远不越过目标（单调逼近）', () => {
    let x = 0
    for (let i = 0; i < 100; i++) {
      x = dampStep(x, 50, 12, 0.016)
      expect(x).toBeLessThan(50)
      expect(x).toBeGreaterThanOrEqual(0)
    }
  })

  it('大 dt 直接收敛到目标', () => {
    expect(dampStep(0, 30, 20, 5)).toBeCloseTo(30, 6)
  })

  it('非有限入参退化成有限值，不把 NaN 传下去', () => {
    expect(Number.isFinite(dampStep(NaN, 100, 9, 0.016))).toBe(true)
    expect(Number.isFinite(dampStep(0, Infinity, 9, 0.016))).toBe(true)
    expect(Number.isFinite(dampStep(0, 100, NaN, 0.016))).toBe(true)
    expect(Number.isFinite(dampStep(0, 100, 9, NaN))).toBe(true)
  })

  it('负 dt 视为 0', () => {
    expect(dampStep(10, 100, 9, -1)).toBe(10)
  })
})
