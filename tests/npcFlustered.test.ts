import { describe, it, expect } from 'vitest'
import { FLUSTEREDS, flusteredOf, flusteredLine, flusteredLevel, isFlustered, flusteredIds } from '../shared/social/npcFlustered'

describe('NPC 慌乱', () => {
  it('每人都有慌乱记录', () => {
    for (const key of Object.keys(FLUSTEREDS)) {
      const v = flusteredOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('flusteredOf 返回副本，未知给 null', () => {
    const key = Object.keys(FLUSTEREDS)[0]
    const v = flusteredOf(key)!
    v.text = '污染'
    expect(flusteredOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(flusteredOf(bad)).toBeNull()
      expect(flusteredLine(bad)).toBe('')
      expect(flusteredLevel(bad)).toBe(0)
      expect(isFlustered(bad)).toBe(false)
    }
  })

  it('flusteredIds 与表键一致', () => {
    expect(flusteredIds()).toEqual(Object.keys(FLUSTEREDS))
  })

  it('flusteredLevel / isFlustered 一致', () => {
    for (const key of Object.keys(FLUSTEREDS)) expect(flusteredLevel(key)).toBe(flusteredOf(key)!.level)
    const hit = Object.keys(FLUSTEREDS).find((k) => flusteredLevel(k) >= 6)!
    expect(isFlustered(hit)).toBe(true)
    expect(isFlustered('nope')).toBe(false)
  })

  it('flusteredLine 含文字', () => {
    const key = Object.keys(FLUSTEREDS)[0]
    expect(flusteredLine(key)).toContain(flusteredOf(key)!.text)
  })
})
