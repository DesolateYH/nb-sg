import { describe, it, expect } from 'vitest'
import { mythOf, allMyths, mythQuote } from '../shared/world/regionMyth'
import { REGIONS } from '../shared/world/regions'

describe('regionMyth — 四带地名由来的传说', () => {
  it('四带各有一个地名由来的神话', () => {
    for (const r of REGIONS) {
      const m = mythOf(r.id)
      expect(m).not.toBeNull()
      expect(m!.text.length).toBeGreaterThan(0)
      expect(m!.title.length).toBeGreaterThan(0)
    }
  })

  it('四段文案与引语互不相同', () => {
    const all = allMyths()
    expect(all.length).toBe(4)
    expect(new Set(all.map((m) => m.text)).size).toBe(4)
    expect(new Set(all.map((m) => m.quote)).size).toBe(4)
  })

  it('未知 id / 原型键返回 null 或空串', () => {
    expect(mythOf('nope')).toBeNull()
    expect(mythOf('toString')).toBeNull()
    expect(mythOf(1)).toBeNull()
    expect(mythQuote('nope')).toBe('')
    expect(mythQuote('toString')).toBe('')
  })
})
