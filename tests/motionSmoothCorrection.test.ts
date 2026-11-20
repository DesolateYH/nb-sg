import { describe, expect, it } from 'vitest'
import { correctionDecay } from '../client/net/motionSmooth'

describe('correctionDecay — 纠偏偏移线性衰减', () => {
  it('剩余时间过半时偏移也过半', () => {
    const out = correctionDecay({ x: 40, y: -20 }, 100, 50, 100)
    expect(out.remainingMs).toBe(50)
    expect(out.offset.x).toBeCloseTo(20, 6)
    expect(out.offset.y).toBeCloseTo(-10, 6)
  })

  it('帧间隔把剩余时间吃光时偏移归零', () => {
    const out = correctionDecay({ x: 40, y: 20 }, 100, 200, 100)
    expect(out.remainingMs).toBe(0)
    expect(out.offset).toEqual({ x: 0, y: 0 })
  })

  it('没有剩余时间时直接归零', () => {
    const out = correctionDecay({ x: 9, y: 9 }, 0, 16, 100)
    expect(out.remainingMs).toBe(0)
    expect(out.offset).toEqual({ x: 0, y: 0 })
  })

  it('返回新对象，不复用入参偏移', () => {
    const src = { x: 10, y: 10 }
    const out = correctionDecay(src, 100, 0, 100)
    out.offset.x = 999
    expect(src.x).toBe(10)
  })

  it('非有限偏移/时间不产出 NaN，总时长非法时退默认', () => {
    const a = correctionDecay({ x: NaN, y: 1 }, 100, 16, 100)
    expect(Number.isFinite(a.offset.x)).toBe(true)
    const b = correctionDecay({ x: 1, y: 1 }, NaN, 16, 100)
    expect(Number.isFinite(b.offset.x)).toBe(true)
    const c = correctionDecay({ x: 1, y: 1 }, 100, 16, 0)
    expect(Number.isFinite(c.offset.x)).toBe(true)
  })
})
