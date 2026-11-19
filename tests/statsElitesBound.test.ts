import { describe, it, expect } from 'vitest'
import { parseStats, statsLines } from '../shared/stats'

function stats(raw: Record<string, unknown>) {
  return parseStats(JSON.stringify(raw))
}

describe('parseStats 的精英数上界', () => {
  it('精英数不超过击杀数，坏存档不再显示「击杀 1，其中精英 100」', () => {
    const s = stats({ kills: 1, elites: 100, deaths: 0, bounties: 0 })
    expect(s.elites).toBe(1)
    const line = statsLines(s).find((l) => l.label === '击杀')
    expect(line?.desc).toContain('精英 1')
  })

  it('没有击杀就没有精英', () => {
    expect(stats({ kills: 0, elites: 5 }).elites).toBe(0)
  })

  it('合法战绩逐位不变', () => {
    const s = stats({ kills: 20, elites: 3, deaths: 2, bounties: 4 })
    expect(s).toEqual({ kills: 20, elites: 3, deaths: 2, bounties: 4 })
  })
})
