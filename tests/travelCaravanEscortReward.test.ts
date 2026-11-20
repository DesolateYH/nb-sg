import { describe, it, expect } from 'vitest'
import { caravanEscortReward } from '../shared/travel'
import { travelEdges } from '../shared/travel'

describe('商队押送报酬估算 caravanEscortReward', () => {
  it('返回非负整数报酬', () => {
    for (const e of travelEdges()) {
      const r = caravanEscortReward(e)
      expect(Number.isInteger(r), `${e.a}-${e.b}`).toBe(true)
      expect(r).toBeGreaterThanOrEqual(0)
    }
  })

  it('距离越远报酬越高（按跨带数与距离）', () => {
    const edges = travelEdges()
    const short = edges.reduce((a, b) => (a.dist < b.dist ? a : b))
    const long = edges.reduce((a, b) => (a.dist > b.dist ? a : b))
    expect(caravanEscortReward(long)).toBeGreaterThanOrEqual(caravanEscortReward(short))
  })

  it('未知边 / null 返回 0', () => {
    expect(caravanEscortReward(null)).toBe(0)
    expect(caravanEscortReward({ a: 'nope', b: 'xigu1', dist: 5 } as never)).toBe(0)
  })

  it('确定性：同一条边两次相同', () => {
    const e = travelEdges()[0]
    expect(caravanEscortReward(e)).toBe(caravanEscortReward(e))
  })

  it('报酬有上限，不会因异常大的 dist 溢出', () => {
    const huge = caravanEscortReward({ a: 'cun', b: 'xigu1', dist: 1e12 } as never)
    expect(Number.isFinite(huge)).toBe(true)
    expect(huge).toBeLessThan(100000)
  })
})
