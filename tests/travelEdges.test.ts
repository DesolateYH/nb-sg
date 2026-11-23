import { describe, it, expect } from 'vitest'
import { travelEdges, type TravelEdge } from '../shared/travel'
import { WAYSTATIONS } from '../shared/waystation'

describe('驿站路网 travelEdges', () => {
  const edges = travelEdges()

  it('恰好 n-1 条边（九座驿站 = 八条边），是一棵树', () => {
    expect(edges).toHaveLength(WAYSTATIONS.length - 1)
  })

  it('每条边两端都是真驿站、不自我环、不重复', () => {
    const ids = new Set(WAYSTATIONS.map((w) => w.id))
    const seen = new Set<string>()
    for (const e of edges) {
      expect(ids.has(e.a), e.a).toBe(true)
      expect(ids.has(e.b), e.b).toBe(true)
      expect(e.a).not.toBe(e.b)
      const key = [e.a, e.b].sort().join('|')
      expect(seen.has(key), key).toBe(false)
      seen.add(key)
    }
  })

  it('每条边长度有限且为正', () => {
    for (const e of edges) {
      expect(Number.isFinite(e.dist), `${e.a}-${e.b}`).toBe(true)
      expect(e.dist).toBeGreaterThan(0)
    }
  })

  it('整张图连通：从中心村出发能走到每一座驿站', () => {
    const adj = new Map<string, string[]>()
    for (const e of edges) {
      if (!adj.has(e.a)) adj.set(e.a, [])
      if (!adj.has(e.b)) adj.set(e.b, [])
      adj.get(e.a)!.push(e.b)
      adj.get(e.b)!.push(e.a)
    }
    const seen = new Set<string>(['cun'])
    const q = ['cun']
    for (let h = 0; h < q.length; h++) {
      for (const n of adj.get(q[h]) ?? []) {
        if (seen.has(n)) continue
        seen.add(n)
        q.push(n)
      }
    }
    for (const w of WAYSTATIONS) expect(seen.has(w.id), w.name).toBe(true)
  })

  it('确定性：两次调用逐字相等', () => {
    expect(travelEdges()).toEqual(edges)
  })
})
