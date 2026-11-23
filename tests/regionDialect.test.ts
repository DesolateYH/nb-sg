import { describe, it, expect } from 'vitest'
import { dialectOf, allDialects } from '../shared/world/regionDialect'
import { REGIONS } from '../shared/world/regions'

describe('regionDialect — 四带方言词', () => {
  it('四带各有一句方言与释义', () => {
    for (const r of REGIONS) {
      const d = dialectOf(r.id)
      expect(d).not.toBeNull()
      expect(d!.word.length).toBeGreaterThan(0)
      expect(d!.meaning.length).toBeGreaterThan(0)
      expect(d!.example.length).toBeGreaterThan(0)
    }
  })

  it('四带方言互不相同', () => {
    const all = allDialects()
    expect(all.length).toBe(4)
    expect(new Set(all.map((d) => d.word)).size).toBe(4)
  })

  it('未知 id / 原型键返回 null', () => {
    expect(dialectOf('nope')).toBeNull()
    expect(dialectOf('toString')).toBeNull()
    expect(dialectOf(1)).toBeNull()
  })
})
