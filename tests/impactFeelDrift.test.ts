import { describe, it, expect } from 'vitest'
import { damagePopDrift, DRIFT_SPAN, safeDriftSeed } from '../client/render/impactFeel'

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

  it('极大有限种子不因乘积溢出毒化飘字偏移', () => {
    // hash01 里 seed*12.9898 对 1e308 会溢出成 Infinity → sin=NaN → 偏移 NaN。
    // 这类种子仍是有限数，现有的 Number.isFinite(seed) 守门拦不住。
    for (const seed of [1e308, 9.9e307, Number.MAX_VALUE]) {
      const d = damagePopDrift(seed)
      expect(Number.isFinite(d)).toBe(true)
      expect(d).toBeGreaterThanOrEqual(-DRIFT_SPAN / 2)
      expect(d).toBeLessThanOrEqual(DRIFT_SPAN / 2)
    }
  })

  it('乘积仍有限的极端种子逐值保持旧散列，不被误夹', () => {
    // 1.383e307 * 12.9898 < Number.MAX_VALUE：属于正常种子。
    // 若按入参大小夹到保守上界，这里会漂移；守乘积才不会误伤。
    const seed = 1.383e307
    const s = Math.sin(seed * 12.9898 + 78.233) * 43758.5453
    expect(damagePopDrift(seed)).toBe((s - Math.floor(s) - 0.5) * DRIFT_SPAN)
  })
})

describe('safeDriftSeed', () => {
  it('正常伤害沿用 amount*131 + seq，逐值不变', () => {
    expect(safeDriftSeed(7, 3)).toBe(7 * 131 + 3)
    expect(safeDriftSeed(1234.5, 999)).toBe(1234.5 * 131 + 999)
  })

  it('乘法溢出时给出有限种子，且连击序号仍能改变散列', () => {
    for (const amount of [1e308, Number.MAX_VALUE]) {
      const a = safeDriftSeed(amount, 0)
      const b = safeDriftSeed(amount, 1)
      expect(Number.isFinite(a)).toBe(true)
      expect(Number.isFinite(b)).toBe(true)
      expect(a).not.toBe(b)
    }
  })
})
