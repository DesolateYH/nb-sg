import { describe, it, expect } from 'vitest'
import { damagePopDrift, DRIFT_SPAN } from '../client/render/impactFeel'

/**
 * 飘字横向散开。原来用 Math.random()：同一场战斗在两台机器上散得不一样，
 * 而且测试完全没法断言「连击的字确实分开了」。改成种子决定式的确定值后，
 * 同一颗种子永远同一个偏移，连击按序号取种子就稳定地撒成一片。
 */
describe('damagePopDrift', () => {
  it('同一个种子结果恒定（可复现）', () => {
    expect(damagePopDrift(7)).toBe(damagePopDrift(7))
    expect(damagePopDrift(1234.5)).toBe(damagePopDrift(1234.5))
  })

  it('偏移量落在 ±DRIFT_SPAN/2 内', () => {
    expect(DRIFT_SPAN).toBe(34)
    for (let i = 0; i < 200; i++) {
      const d = damagePopDrift(i)
      expect(d).toBeGreaterThanOrEqual(-DRIFT_SPAN / 2)
      expect(d).toBeLessThanOrEqual(DRIFT_SPAN / 2)
    }
  })

  it('不同种子给出不同偏移，连击不会叠在一条竖线上', () => {
    const values = new Set(Array.from({ length: 24 }, (_, i) => damagePopDrift(i)))
    expect(values.size).toBeGreaterThan(20)
  })

  it('非有限种子退化为 0（不把 NaN 喂进 setPosition）', () => {
    expect(damagePopDrift(Number.NaN)).toBe(0)
    expect(damagePopDrift(Number.POSITIVE_INFINITY)).toBe(0)
  })
})
