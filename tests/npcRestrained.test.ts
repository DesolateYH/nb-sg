import { describe, it, expect } from 'vitest'
import { RESTRAINEDS, restrainedOf, restrainedLine, restrainedLevel, isRestrained, restrainedIds } from '../shared/social/npcRestrained'

describe('NPC 克制', () => {
  it('每人都有克制记录', () => {
    for (const key of Object.keys(RESTRAINEDS)) {
      const v = restrainedOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('restrainedOf 返回副本，未知给 null', () => {
    const key = Object.keys(RESTRAINEDS)[0]
    const v = restrainedOf(key)!
    v.text = '污染'
    expect(restrainedOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(restrainedOf(bad)).toBeNull()
      expect(restrainedLine(bad)).toBe('')
      expect(restrainedLevel(bad)).toBe(0)
      expect(isRestrained(bad)).toBe(false)
    }
  })

  it('restrainedIds 与表键一致', () => {
    expect(restrainedIds()).toEqual(Object.keys(RESTRAINEDS))
  })

  it('restrainedLevel / isRestrained 一致', () => {
    for (const key of Object.keys(RESTRAINEDS)) expect(restrainedLevel(key)).toBe(restrainedOf(key)!.level)
    const hit = Object.keys(RESTRAINEDS).find((k) => restrainedLevel(k) >= 7)!
    expect(isRestrained(hit)).toBe(true)
    expect(isRestrained('nope')).toBe(false)
  })

  it('restrainedLine 含文字', () => {
    const key = Object.keys(RESTRAINEDS)[0]
    expect(restrainedLine(key)).toContain(restrainedOf(key)!.text)
  })
})
