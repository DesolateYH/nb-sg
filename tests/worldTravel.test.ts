import { describe, it, expect } from 'vitest'
import { stationDistance, travelEdges } from '../shared/world/travel'
import { WAYSTATIONS, waystationOf } from '../shared/waystation'

describe('stationDistance 守门', () => {
  it('两座真驿站的距离为正且有限，自己到自己为 0', () => {
    const a = waystationOf('cun')!
    const b = waystationOf('guji3')!
    expect(stationDistance(a, b)).toBeGreaterThan(0)
    expect(Number.isFinite(stationDistance(a, b))).toBe(true)
    expect(stationDistance(a, a)).toBe(0)
  })

  it('坏输入回退 0，不产 NaN', () => {
    expect(stationDistance(null as never, null as never)).toBe(0)
    expect(stationDistance({ ...waystationOf('cun')!, x: NaN }, waystationOf('guji3')!)).toBe(0)
  })
})

describe('travelEdges 驿站路网（最小生成树）', () => {
  const edges = travelEdges()

  it('恰好 n-1 条边，是一棵树', () => {
    expect(edges).toHaveLength(WAYSTATIONS.length - 1)
  })

  it('每条边两端都是真驿站、不自环、不重复', () => {
    const ids = new Set(WAYSTATIONS.map((w) => w.id))
    const seen = new Set<string>()
    for (const e of edges) {
      expect(ids.has(e.a)).toBe(true)
      expect(ids.has(e.b)).toBe(true)
      expect(e.a).not.toBe(e.b)
      const key = [e.a, e.b].sort().join('|')
      expect(seen.has(key)).toBe(false)
      seen.add(key)
    }
  })

  it('每条边长度有限且为正', () => {
    for (const e of edges) {
      expect(Number.isFinite(e.dist)).toBe(true)
      expect(e.dist).toBeGreaterThan(0)
    }
  })

  it('整张图连通：从中心村能到每一座驿站', () => {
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
    for (const w of WAYSTATIONS) expect(seen.has(w.id)).toBe(true)
  })

  it('确定性：两次调用逐字相等', () => {
    expect(travelEdges()).toEqual(edges)
  })
})
