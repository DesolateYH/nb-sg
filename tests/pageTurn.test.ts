import { describe, expect, it } from 'vitest'
import {
  PAGE_SLIDE_MS, PAGE_SLIDE_PX, pageCount, pageOf, pageRange, pageSlideX, pageTurn,
} from '../client/ui/pageTurn'

/** 背包/技能栏翻页的纯数据：分页、方向、环绕、入场位移；参数 demo 自创。 */
describe('pageCount / pageOf', () => {
  it('按每页条数算页数与条目所属页', () => {
    expect(pageCount(0, 10)).toBe(0)
    expect(pageCount(1, 10)).toBe(1)
    expect(pageCount(21, 10)).toBe(3)
    expect(pageOf(0, 10)).toBe(0)
    expect(pageOf(9, 10)).toBe(0)
    expect(pageOf(10, 10)).toBe(1)
  })

  it('坏输入退化为 0，不产 NaN', () => {
    for (const n of [NaN, Infinity, -Infinity, -1]) {
      expect(pageCount(n, 10)).toBe(0)
      expect(pageOf(n, 10)).toBe(0)
      expect(pageCount(10, n)).toBe(0)
      expect(pageOf(10, n)).toBe(0)
    }
  })
})

describe('pageRange', () => {
  it('给出该页的 [start,end) 区间，末页不越界', () => {
    expect(pageRange(0, 10, 21)).toEqual({ start: 0, end: 10 })
    expect(pageRange(2, 10, 21)).toEqual({ start: 20, end: 21 })
    expect(pageRange(5, 10, 21)).toEqual({ start: 21, end: 21 })
  })

  it('坏输入给空区间', () => {
    for (const p of [NaN, Infinity, -1]) {
      expect(pageRange(p, 10, 21)).toEqual({ start: 0, end: 0 })
    }
    expect(pageRange(0, 0, 21)).toEqual({ start: 0, end: 0 })
  })
})

describe('pageTurn', () => {
  it('前进为 +1、后退为 −1，同页为 0', () => {
    expect(pageTurn(0, 1, 3)).toEqual({ direction: 1, wrapped: false })
    expect(pageTurn(2, 1, 3)).toEqual({ direction: -1, wrapped: false })
    expect(pageTurn(1, 1, 3)).toEqual({ direction: 0, wrapped: false })
  })

  it('首尾环绕时标记 wrapped，方向仍按视觉意图', () => {
    expect(pageTurn(2, 0, 3)).toEqual({ direction: 1, wrapped: true })
    expect(pageTurn(0, 2, 3)).toEqual({ direction: -1, wrapped: true })
  })

  it('页数不足或页码越界时退化为无动画', () => {
    expect(pageTurn(0, 1, 1).direction).toBe(0)
    expect(pageTurn(0, 1, 0).direction).toBe(0)
    expect(pageTurn(-1, 1, 3).direction).toBe(0)
    expect(pageTurn(0, 3, 3).direction).toBe(0)
  })
})

describe('pageSlideX', () => {
  it('入场从 ±distance 收敛到 0，走缓出曲线', () => {
    expect(pageSlideX(1, 0)).toBeCloseTo(PAGE_SLIDE_PX, 6)
    expect(pageSlideX(1, 1)).toBe(0)
    expect(pageSlideX(-1, 0)).toBeCloseTo(-PAGE_SLIDE_PX, 6)
    expect(pageSlideX(-1, 1)).toBe(0)
    expect(pageSlideX(0, 0)).toBe(0)
  })

  it('非有限距离退化为 0，单调不回弹', () => {
    expect(pageSlideX(1, 0, NaN)).toBe(0)
    const xs = [0, 0.25, 0.5, 1].map((p) => pageSlideX(1, p))
    for (let i = 1; i < xs.length; i++) expect(xs[i]).toBeLessThanOrEqual(xs[i - 1])
  })
})
