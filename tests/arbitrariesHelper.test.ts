import { describe, it, expect } from 'vitest'
import { mulberry32 } from './helpers/rng'
import { int, float, bool, oneof, pos, grid, sample } from './helpers/arbitraries'

const R = () => mulberry32(1234)

describe('arbitraries（fuzz 数据生成器）', () => {
  it('int 在闭区间内且含两端', () => {
    const vals = sample(int(-3, 5), R(), 400)
    expect(vals.every((v) => Number.isInteger(v) && v >= -3 && v <= 5)).toBe(true)
    expect(new Set(vals).has(-3)).toBe(true)
    expect(new Set(vals).has(5)).toBe(true)
  })

  it('float 落在 [min,max) 且有限', () => {
    const vals = sample(float(-1.5, 2.5), R(), 500)
    expect(vals.every((v) => Number.isFinite(v) && v >= -1.5 && v < 2.5)).toBe(true)
  })

  it('bool 两种值都会出现', () => {
    const vals = sample(bool, R(), 100)
    expect(new Set(vals)).toEqual(new Set([true, false]))
  })

  it('oneof 只返回候选元素；空候选明确报错', () => {
    const vals = sample(oneof('a', 'b', 'c'), R(), 100)
    expect(vals.every((v) => ['a', 'b', 'c'].includes(v))).toBe(true)
    expect(() => oneof()(R())).toThrow(/empty/)
  })

  it('pos 产出有限坐标', () => {
    const vals = sample(pos, R(), 200)
    expect(vals.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y))).toBe(true)
  })

  it('grid 尺寸受控、格子全是布尔、可指定填充率', () => {
    const gs = sample(grid({ w: 6, h: 4, wallRate: 0.5 }), R(), 30)
    for (const g of gs) {
      expect(g.cells.length).toBe(4)
      expect(g.cells.every((row) => row.length === 6)).toBe(true)
      expect(g.cells.every((row) => row.every((c) => typeof c === 'boolean'))).toBe(true)
    }
    const none = sample(grid({ w: 4, h: 4, wallRate: 0 }), R(), 5)
    expect(none.every((g) => g.cells.every((row) => row.every((c) => c === false)))).toBe(true)
    const all = sample(grid({ w: 4, h: 4, wallRate: 1 }), R(), 5)
    expect(all.every((g) => g.cells.every((row) => row.every((c) => c === true)))).toBe(true)
  })

  it('sample 同种子可重放', () => {
    expect(sample(int(0, 9), mulberry32(99), 20)).toEqual(sample(int(0, 9), mulberry32(99), 20))
  })
})
