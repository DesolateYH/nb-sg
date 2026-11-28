import { describe, it, expect } from 'vitest'
import { HYPOCRISIES, hypocrisyOf, hypocrisyLine, hypocrisyLevel, isHypocritical, hypocrisyIds } from '../shared/social/npcHypocrisy'

describe('NPC 虚伪', () => {
  it('每人都有虚伪记录', () => {
    for (const key of Object.keys(HYPOCRISIES)) {
      const v = hypocrisyOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('hypocrisyOf 返回副本，未知给 null', () => {
    const key = Object.keys(HYPOCRISIES)[0]
    const v = hypocrisyOf(key)!
    v.text = '污染'
    expect(hypocrisyOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(hypocrisyOf(bad)).toBeNull()
      expect(hypocrisyLine(bad)).toBe('')
      expect(hypocrisyLevel(bad)).toBe(0)
      expect(isHypocritical(bad)).toBe(false)
    }
  })

  it('hypocrisyIds 与表键一致', () => {
    expect(hypocrisyIds()).toEqual(Object.keys(HYPOCRISIES))
  })

  it('hypocrisyLevel / isHypocritical 一致', () => {
    for (const key of Object.keys(HYPOCRISIES)) expect(hypocrisyLevel(key)).toBe(hypocrisyOf(key)!.level)
    const hit = Object.keys(HYPOCRISIES).find((k) => hypocrisyLevel(k) >= 6)!
    expect(isHypocritical(hit)).toBe(true)
    expect(isHypocritical('nope')).toBe(false)
  })

  it('hypocrisyLine 含文字', () => {
    const key = Object.keys(HYPOCRISIES)[0]
    expect(hypocrisyLine(key)).toContain(hypocrisyOf(key)!.text)
  })
})
