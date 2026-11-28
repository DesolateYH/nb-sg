import { describe, it, expect } from 'vitest'
import { VIGILANCES, vigilanceOf, vigilanceLine, vigilanceLevel, isVigilant, vigilanceIds } from '../shared/social/npcVigilance'

describe('NPC 戒备', () => {
  it('每人都有戒备记录', () => {
    for (const key of Object.keys(VIGILANCES)) {
      const v = vigilanceOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('vigilanceOf 返回副本，未知给 null', () => {
    const key = Object.keys(VIGILANCES)[0]
    const v = vigilanceOf(key)!
    v.text = '污染'
    expect(vigilanceOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(vigilanceOf(bad)).toBeNull()
      expect(vigilanceLine(bad)).toBe('')
      expect(vigilanceLevel(bad)).toBe(0)
      expect(isVigilant(bad)).toBe(false)
    }
  })

  it('vigilanceIds 与表键一致', () => {
    expect(vigilanceIds()).toEqual(Object.keys(VIGILANCES))
  })

  it('vigilanceLevel / isVigilant 一致', () => {
    for (const key of Object.keys(VIGILANCES)) expect(vigilanceLevel(key)).toBe(vigilanceOf(key)!.level)
    const hit = Object.keys(VIGILANCES).find((k) => vigilanceLevel(k) >= 7)!
    expect(isVigilant(hit)).toBe(true)
    expect(isVigilant('nope')).toBe(false)
  })

  it('vigilanceLine 含文字', () => {
    const key = Object.keys(VIGILANCES)[0]
    expect(vigilanceLine(key)).toContain(vigilanceOf(key)!.text)
  })
})
