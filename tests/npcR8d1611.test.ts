import { describe, it, expect } from 'vitest'
import { R8D1611, r8d1611Of, r8d1611Line, r8d1611Level, isR8D1611, r8d1611Ids } from '../shared/social/npcR8d1611'

describe('NPC 从容识', () => {
  it('每人都有从容识记录', () => {
    for (const key of Object.keys(R8D1611)) {
      const v = r8d1611Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1611Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1611)[0]
    const v = r8d1611Of(key)!
    v.text = '污染'
    expect(r8d1611Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1611Of(bad)).toBeNull()
      expect(r8d1611Line(bad)).toBe('')
      expect(r8d1611Level(bad)).toBe(0)
      expect(isR8D1611(bad)).toBe(false)
    }
  })

  it('r8d1611Ids 与表键一致', () => {
    expect(r8d1611Ids()).toEqual(Object.keys(R8D1611))
  })

  it('r8d1611Level / isR8D1611 一致', () => {
    for (const key of Object.keys(R8D1611)) expect(r8d1611Level(key)).toBe(r8d1611Of(key)!.level)
    const hit = Object.keys(R8D1611).find((k) => r8d1611Level(k) >= 1)!
    expect(isR8D1611(hit)).toBe(true)
    expect(isR8D1611('nope')).toBe(false)
  })

  it('r8d1611Line 含文字', () => {
    const key = Object.keys(R8D1611)[0]
    expect(r8d1611Line(key)).toContain(r8d1611Of(key)!.text)
  })
})
