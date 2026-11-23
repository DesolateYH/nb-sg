import { describe, it, expect } from 'vitest'
import { luckyCoinAt, luckyCoinValue, COIN_PERIOD } from '../shared/world/luckyCoin'

describe('luckyCoin — 按坐标与 tick 派生的隐藏钱币', () => {
  it('网格上能搜到福币，结果确定可复现', () => {
    let found: { x: number; y: number; id: string } | null = null
    for (let gx = 0; gx < 40 && !found; gx++) {
      for (let gy = 0; gy < 40; gy++) {
        const c = luckyCoinAt(gx * 100 + 50, gy * 100 + 50, 0)
        if (c) { found = { x: gx, y: gy, id: c.id }; break }
      }
    }
    expect(found).not.toBeNull()
    const again = luckyCoinAt(found!.x * 100 + 50, found!.y * 100 + 50, 0)
    expect(again!.id).toBe(found!.id)
  })

  it('换一个 tick 相位，同一格未必还有福币', () => {
    const a = luckyCoinAt(550, 550, 0)
    const b = luckyCoinAt(550, 550, COIN_PERIOD)
    // 相位不同，结果允许变化（不强求一定不同，但函数必须都给合法值或 null）
    expect(a === null || typeof a.id === 'string').toBe(true)
    expect(b === null || typeof b.id === 'string').toBe(true)
  })

  it('福币面值为正且确定', () => {
    for (let i = 0; i < 20; i++) {
      const v = luckyCoinValue(i)
      expect(v).toBeGreaterThan(0)
      expect(v).toBe(luckyCoinValue(i))
    }
  })

  it('坏坐标 / 坏 tick 返回 null', () => {
    expect(luckyCoinAt(NaN, 0, 0)).toBeNull()
    expect(luckyCoinAt(0, Infinity, 0)).toBeNull()
    expect(luckyCoinAt(0, 0, NaN)).toBeNull()
    expect(luckyCoinAt(0, 0, -1)).toBeNull()
  })
})
