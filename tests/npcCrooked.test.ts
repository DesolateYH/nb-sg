import { describe, it, expect } from 'vitest'
import { CROOKEDS, crookedOf, crookedLine, crookedLevel, isCrooked, crookedIds } from '../shared/social/npcCrooked'

describe('NPC 奸诈', () => {
  it('每人都有奸诈记录', () => {
    for (const key of Object.keys(CROOKEDS)) {
      const v = crookedOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('crookedOf 返回副本，未知给 null', () => {
    const key = Object.keys(CROOKEDS)[0]
    const v = crookedOf(key)!
    v.text = '污染'
    expect(crookedOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(crookedOf(bad)).toBeNull()
      expect(crookedLine(bad)).toBe('')
      expect(crookedLevel(bad)).toBe(0)
      expect(isCrooked(bad)).toBe(false)
    }
  })

  it('crookedIds 与表键一致', () => {
    expect(crookedIds()).toEqual(Object.keys(CROOKEDS))
  })

  it('crookedLevel / isCrooked 一致', () => {
    for (const key of Object.keys(CROOKEDS)) expect(crookedLevel(key)).toBe(crookedOf(key)!.level)
    const hit = Object.keys(CROOKEDS).find((k) => crookedLevel(k) >= 6)!
    expect(isCrooked(hit)).toBe(true)
    expect(isCrooked('nope')).toBe(false)
  })

  it('crookedLine 含文字', () => {
    const key = Object.keys(CROOKEDS)[0]
    expect(crookedLine(key)).toContain(crookedOf(key)!.text)
  })
})
