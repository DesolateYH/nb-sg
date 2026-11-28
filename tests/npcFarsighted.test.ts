import { describe, it, expect } from 'vitest'
import { FARSIGHTEDS, farsightedOf, farsightedLine, farsightedLevel, isFarsighted, farsightedIds } from '../shared/social/npcFarsighted'

describe('NPC 远见', () => {
  it('每人都有远见记录', () => {
    for (const key of Object.keys(FARSIGHTEDS)) {
      const v = farsightedOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('farsightedOf 返回副本，未知给 null', () => {
    const key = Object.keys(FARSIGHTEDS)[0]
    const v = farsightedOf(key)!
    v.text = '污染'
    expect(farsightedOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(farsightedOf(bad)).toBeNull()
      expect(farsightedLine(bad)).toBe('')
      expect(farsightedLevel(bad)).toBe(0)
      expect(isFarsighted(bad)).toBe(false)
    }
  })

  it('farsightedIds 与表键一致', () => {
    expect(farsightedIds()).toEqual(Object.keys(FARSIGHTEDS))
  })

  it('farsightedLevel / isFarsighted 一致', () => {
    for (const key of Object.keys(FARSIGHTEDS)) expect(farsightedLevel(key)).toBe(farsightedOf(key)!.level)
    const hit = Object.keys(FARSIGHTEDS).find((k) => farsightedLevel(k) >= 7)!
    expect(isFarsighted(hit)).toBe(true)
    expect(isFarsighted('nope')).toBe(false)
  })

  it('farsightedLine 含文字', () => {
    const key = Object.keys(FARSIGHTEDS)[0]
    expect(farsightedLine(key)).toContain(farsightedOf(key)!.text)
  })
})
