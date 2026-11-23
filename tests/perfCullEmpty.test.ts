import { describe, it, expect, vi, afterEach } from 'vitest'
import { cullAoi } from '../shared/aoi'

/**
 * 性能：cullWorld 每 tick 每客户端对 mobs/drops/projectiles/fields 各调一次 cullAoi；
 * 其中后三类常常整张表是空的。空数组时 filter 一遍纯属无用功，
 * 直接返回新空数组即可（不共享引用，调用方改也不会互相污染）。
 */
afterEach(() => vi.restoreAllMocks())

describe('cullAoi 空表早退', () => {
  it('空数组不触发 filter，仍返回新数组', () => {
    const spy = vi.spyOn(Array.prototype, 'filter')
    const out = cullAoi<{ x: number; y: number }>([], 100, 100)
    expect(spy).not.toHaveBeenCalled()
    expect(out).toEqual([])
    expect(out).not.toBe(cullAoi<{ x: number; y: number }>([], 100, 100))
  })

  it('非空数组仍逐项过滤，行为不变', () => {
    const items = [{ x: 100, y: 100 }, { x: 9000, y: 9000 }]
    const out = cullAoi(items, 100, 100, 500)
    expect(out).toEqual([{ x: 100, y: 100 }])
  })
})
