import { describe, expect, it } from 'vitest'
import { finitePos, type Pos } from '../shared/moveGuard'

describe('finitePos — 非有限坐标守门', () => {
  it('合法坐标原样返回', () => {
    expect(finitePos({ x: 12, y: -7 })).toEqual({ x: 12, y: -7 })
  })

  it('x 为 NaN 时整单退回 fallback，不保留 y', () => {
    expect(finitePos({ x: NaN, y: 50 }, { x: 3, y: 4 })).toEqual({ x: 3, y: 4 })
  })

  it('y 为 Infinity 时整单退回 fallback', () => {
    expect(finitePos({ x: 20, y: Infinity }, { x: 3, y: 4 })).toEqual({ x: 3, y: 4 })
  })

  it('null / undefined 退回 fallback', () => {
    expect(finitePos(null, { x: 1, y: 2 })).toEqual({ x: 1, y: 2 })
    expect(finitePos(undefined, { x: 1, y: 2 })).toEqual({ x: 1, y: 2 })
  })

  it('fallback 自身非有限时退到原点', () => {
    expect(finitePos({ x: NaN, y: 1 }, { x: NaN, y: 2 })).toEqual({ x: 0, y: 0 })
    expect(finitePos(null, { x: Infinity, y: 2 })).toEqual({ x: 0, y: 0 })
  })

  it('返回副本，调用方改动不污染入参', () => {
    const src: Pos = { x: 5, y: 6 }
    const out = finitePos(src)
    out.x = 999
    expect(src.x).toBe(5)
    expect(finitePos(src)).toEqual({ x: 5, y: 6 })
  })
})
