import { describe, it, expect } from 'vitest'
import { R8D2611, r8d2611Of, r8d2611Line, r8d2611Level, isR8D2611, r8d2611Ids } from '../shared/social/npcR8d2611'

describe('NPC 从容韧', () => {
  it('每人都有从容韧记录', () => {
    for (const key of Object.keys(R8D2611)) {
      const v = r8d2611Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2611Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2611)[0]
    const v = r8d2611Of(key)!
    v.text = '污染'
    expect(r8d2611Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2611Of(bad)).toBeNull()
      expect(r8d2611Line(bad)).toBe('')
      expect(r8d2611Level(bad)).toBe(0)
      expect(isR8D2611(bad)).toBe(false)
    }
  })

  it('r8d2611Ids 与表键一致', () => {
    expect(r8d2611Ids()).toEqual(Object.keys(R8D2611))
  })

  it('r8d2611Level / isR8D2611 一致', () => {
    for (const key of Object.keys(R8D2611)) expect(r8d2611Level(key)).toBe(r8d2611Of(key)!.level)
    const hit = Object.keys(R8D2611).find((k) => r8d2611Level(k) >= 1)!
    expect(isR8D2611(hit)).toBe(true)
    expect(isR8D2611('nope')).toBe(false)
  })

  it('r8d2611Line 含文字', () => {
    const key = Object.keys(R8D2611)[0]
    expect(r8d2611Line(key)).toContain(r8d2611Of(key)!.text)
  })
})
