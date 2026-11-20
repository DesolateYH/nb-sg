import { describe, it, expect } from 'vitest'
import { explorationProgress } from '../shared/world/explore'
import { WAYSTATIONS } from '../shared/waystation'

describe('explorationProgress 踏勘进度', () => {
  const all = WAYSTATIONS.map((w) => w.id)

  it('开局只有中心村：进度 1/9', () => {
    const p = explorationProgress(['cun'])
    expect(p.visited).toBe(1)
    expect(p.total).toBe(WAYSTATIONS.length)
    expect(p.ratio).toBeCloseTo(1 / WAYSTATIONS.length)
    expect(p.text).toContain('1')
  })

  it('全部踏勘：进度 9/9，ratio 为 1', () => {
    const p = explorationProgress(all)
    expect(p.visited).toBe(WAYSTATIONS.length)
    expect(p.ratio).toBe(1)
  })

  it('重复 id / 未知 id / 损坏存档不重复计数', () => {
    const p = explorationProgress([...all, ...all, 'nope', 'toString'])
    expect(p.visited).toBe(WAYSTATIONS.length)
  })

  it('非数组输入按空集合处理（退化成只有中心村也不算）', () => {
    expect(explorationProgress(null as never).visited).toBe(0)
    expect(explorationProgress('cun' as never).visited).toBe(0)
    expect(explorationProgress([42, null] as never).visited).toBe(0)
  })

  it('ratio 恒在 0..1，remain 不为负', () => {
    for (const v of [[], ['cun'], all, [...all, 'x']]) {
      const p = explorationProgress(v)
      expect(p.ratio).toBeGreaterThanOrEqual(0)
      expect(p.ratio).toBeLessThanOrEqual(1)
      expect(p.remain).toBeGreaterThanOrEqual(0)
      expect(p.remain).toBe(p.total - p.visited)
    }
  })
})
