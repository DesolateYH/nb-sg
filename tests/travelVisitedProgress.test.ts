import { describe, it, expect } from 'vitest'
import { visitedProgress } from '../shared/travel'
import { WAYSTATIONS } from '../shared/waystation'

describe('踏勘进度 visitedProgress', () => {
  it('0 踏勘时 got=0、all=9，比例 0', () => {
    const p = visitedProgress([])
    expect(p.got).toBe(0)
    expect(p.all).toBe(WAYSTATIONS.length)
    expect(p.ratio).toBe(0)
  })

  it('全踏勘时 got=all、比例 1', () => {
    const all = WAYSTATIONS.map((w) => w.id)
    const p = visitedProgress(all)
    expect(p.got).toBe(p.all)
    expect(p.ratio).toBe(1)
  })

  it('部分踏勘时比例 = got/all，夹在 0..1', () => {
    const p = visitedProgress(['cun', 'xigu1', 'xigu2'])
    expect(p.got).toBe(3)
    expect(p.ratio).toBeCloseTo(3 / 9, 6)
    expect(p.ratio).toBeGreaterThanOrEqual(0)
    expect(p.ratio).toBeLessThanOrEqual(1)
  })

  it('未知 id / 重复 id 不重复计数', () => {
    const p = visitedProgress(['cun', 'cun', '__proto__', 'nope'])
    expect(p.got).toBe(1)
  })

  it('脏 visited（非数组）按空处理，不抛错', () => {
    const p = visitedProgress(null as unknown as string[])
    expect(p.got).toBe(0)
    expect(p.ratio).toBe(0)
  })

  it('文案含 got/all', () => {
    const p = visitedProgress(['cun'])
    expect(p.text).toContain('1')
    expect(p.text).toContain('9')
  })
})
