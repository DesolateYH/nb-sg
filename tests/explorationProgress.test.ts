import { describe, it, expect } from 'vitest'
import { WAYSTATIONS } from '../shared/waystation'
import { explorationProgress } from '../shared/explorationProgress'

const ids = WAYSTATIONS.map((w) => w.id)

describe('探索进度', () => {
  it('开局只踏勘过中心村，进度 1/9', () => {
    const p = explorationProgress(['cun'])
    expect(p.stations.got).toBe(1)
    expect(p.stations.all).toBe(WAYSTATIONS.length)
  })

  it('重复/未知 id 不凑数 —— 与 visitedCount 同一判据', () => {
    const p = explorationProgress(['cun', 'cun', 'nope', '__proto__'])
    expect(p.stations.got).toBe(1)
  })

  it('踏勘过的驿站按所在带计数，四带覆盖数随 visited 增长', () => {
    const one = explorationProgress(['cun'])
    const all = explorationProgress(ids)
    expect(all.zones.got).toBeGreaterThan(one.zones.got)
    expect(all.zones.all).toBe(4)
  })

  it('百分比 0..100，非数组 visited 按 0 处理不抛', () => {
    expect(explorationProgress(ids).percent).toBe(100)
    expect(explorationProgress([]).percent).toBe(0)
    for (const bad of [null, undefined, 'cun', 42] as any[]) {
      const p = explorationProgress(bad)
      expect(p.stations.got).toBe(0)
      expect(p.percent).toBeGreaterThanOrEqual(0)
      expect(p.percent).toBeLessThanOrEqual(100)
    }
  })
})
