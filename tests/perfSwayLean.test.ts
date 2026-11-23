import { describe, it, expect, vi, afterEach } from 'vitest'
import { swayLean } from '../client/render/foliage'

/**
 * 性能：swayLean 每撮草每帧调一次，用 [6 个数].every(Number.isFinite)
 * 每次建一个数组和一个回调。改成显式有限性检查，判据逐项顺序不变。
 */
afterEach(() => vi.restoreAllMocks())

describe('swayLean 不用 every', () => {
  it('合法输入不触发 Array.prototype.every，结果不变', () => {
    const spy = vi.spyOn(Array.prototype, 'every')
    const got = swayLean(1, 0.5, 1, 1, 10, 0.5)
    expect(spy).not.toHaveBeenCalled()
    expect(Number.isFinite(got)).toBe(true)
    expect(swayLean(1, 0.5, 1, 1, 10, 0)).toBe(0)
  })

  it('任一非有限输入仍返回 0', () => {
    expect(swayLean(NaN, 0, 1, 1, 10, 0.5)).toBe(0)
    expect(swayLean(1, Infinity, 1, 1, 10, 0.5)).toBe(0)
    expect(swayLean(1, 0, 1, 1, 10, NaN)).toBe(0)
  })

  it('负 gust/sway/h 仍返回 0', () => {
    expect(swayLean(1, 0, -1, 1, 10, 0.5)).toBe(0)
    expect(swayLean(1, 0, 1, -1, 10, 0.5)).toBe(0)
  })
})
