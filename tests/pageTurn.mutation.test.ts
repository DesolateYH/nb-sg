import { describe, expect, it } from 'vitest'
import {
  PAGE_SLIDE_MS, PAGE_SLIDE_PX, pageCount, pageOf, pageRange, pageTurn,
} from '../client/ui/pageTurn'

// 变异硬化：入场时长与位移的规格常量、分页与页码的 0 边界（0 为坏值，小于 1 的合法值）、
// 页区间的守卫与夹取、翻页方向的页数下界、越界与非有限守卫，以及环绕时的视觉方向。
const NO_TURN = { direction: 0, wrapped: false }

describe('pageTurn 变异硬化', () => {
  it('入场时长与位移按规格为 160ms 与 18px', () => {
    expect(PAGE_SLIDE_MS).toBe(160)
    expect(PAGE_SLIDE_PX).toBe(18)
  })

  it('每页条数为 0 或总数小于 1 的分页按规格处理', () => {
    expect(pageCount(10, 1)).toBe(10)
    expect(pageCount(10, 0)).toBe(0)
    expect(pageCount(0.5, 10)).toBe(1)
  })

  it('每页条数为 0 时无法定位页，且小于 1 的每页条数仍按真实比例分页', () => {
    expect(pageOf(5, 0)).toBe(0)
    expect(pageOf(0.5, 0.25)).toBe(2)
    expect(pageOf(5, 1)).toBe(5)
  })

  it('页码非有限或越界时区间为空，小于 1 的每页条数与总数仍按真实区间', () => {
    expect(pageRange(NaN, 5, 10)).toEqual({ start: 0, end: 0 })
    expect(pageRange(-1, 5, 10)).toEqual({ start: 0, end: 0 })
    expect(pageRange(0, 0.5, 10)).toEqual({ start: 0, end: 0.5 })
    expect(pageRange(0, 5, 0.5)).toEqual({ start: 0, end: 0.5 })
  })

  it('页数不足 2 或任一端点非有限、越界时不翻页', () => {
    expect(pageTurn(NaN, 1, 3)).toEqual(NO_TURN)
    expect(pageTurn(0, NaN, 3)).toEqual(NO_TURN)
    expect(pageTurn(0, 1, NaN)).toEqual(NO_TURN)
    expect(pageTurn(-1, 1, 3)).toEqual(NO_TURN)
    expect(pageTurn(0, -1, 3)).toEqual(NO_TURN)
    expect(pageTurn(3, 1, 3)).toEqual(NO_TURN)
    expect(pageTurn(0, 3, 3)).toEqual(NO_TURN)
  })

  it('恰两页时可以翻页', () => {
    expect(pageTurn(0, 1, 2)).toEqual({ direction: 1, wrapped: false })
  })

  it('相邻页按索引差给方向，环绕时按视觉意图给方向', () => {
    expect(pageTurn(0, 1, 3)).toEqual({ direction: 1, wrapped: false })
    expect(pageTurn(1, 0, 3)).toEqual({ direction: -1, wrapped: false })
    expect(pageTurn(2, 0, 3)).toEqual({ direction: 1, wrapped: true })
    expect(pageTurn(0, 2, 3)).toEqual({ direction: -1, wrapped: true })
  })
})
