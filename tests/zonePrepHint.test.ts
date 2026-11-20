import { describe, it, expect } from 'vitest'
import type { Terrain } from '../shared/map'
import {
  ZONE_PREP_HINT, zonePrepHint, zonePrepHints,
} from '../shared/zonePrepHint'

const ORDER: Terrain[] = ['bamboo', 'creek', 'ruins', 'scree']

describe('四带出发提示', () => {
  it('四带各有一句非空提示', () => {
    for (const t of ORDER) {
      expect(zonePrepHint(t), t).toBe(ZONE_PREP_HINT[t])
      expect(zonePrepHint(t).length).toBeGreaterThan(0)
    }
  })

  it('四带提示互不相同 —— 每带带的东西/要注意的事不一样', () => {
    const hints = ORDER.map(zonePrepHint)
    expect(new Set(hints).size).toBe(4)
  })

  it('越往外提示越具体：四带提到金创药与守护，内带提毒', () => {
    expect(zonePrepHint('bamboo')).toContain('毒')
    expect(zonePrepHint('scree')).toContain('守')
  })

  it('zonePrepHints 按内到外四行返回，带名与提示一一对应', () => {
    const rows = zonePrepHints()
    expect(rows.map((r) => r.terrain)).toEqual(ORDER)
    for (const r of rows) expect(r.hint).toBe(zonePrepHint(r.terrain))
  })

  it('未知地带与非字符串输入返回空串，不抛', () => {
    for (const bad of ['nope', '', 'toString', '__proto__', 42, null, undefined] as any[]) {
      expect(zonePrepHint(bad)).toBe('')
    }
  })
})
