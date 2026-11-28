import { describe, it, expect } from 'vitest'
import { SUPERFICIALS, superficialOf, superficialLine, superficialLevel, isSuperficial, superficialIds } from '../shared/social/npcSuperficial'

describe('NPC 浮躁', () => {
  it('每人都有浮躁记录', () => {
    for (const key of Object.keys(SUPERFICIALS)) {
      const v = superficialOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('superficialOf 返回副本，未知给 null', () => {
    const key = Object.keys(SUPERFICIALS)[0]
    const v = superficialOf(key)!
    v.text = '污染'
    expect(superficialOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(superficialOf(bad)).toBeNull()
      expect(superficialLine(bad)).toBe('')
      expect(superficialLevel(bad)).toBe(0)
      expect(isSuperficial(bad)).toBe(false)
    }
  })

  it('superficialIds 与表键一致', () => {
    expect(superficialIds()).toEqual(Object.keys(SUPERFICIALS))
  })

  it('superficialLevel / isSuperficial 一致', () => {
    for (const key of Object.keys(SUPERFICIALS)) expect(superficialLevel(key)).toBe(superficialOf(key)!.level)
    const hit = Object.keys(SUPERFICIALS).find((k) => superficialLevel(k) >= 6)!
    expect(isSuperficial(hit)).toBe(true)
    expect(isSuperficial('nope')).toBe(false)
  })

  it('superficialLine 含文字', () => {
    const key = Object.keys(SUPERFICIALS)[0]
    expect(superficialLine(key)).toContain(superficialOf(key)!.text)
  })
})
