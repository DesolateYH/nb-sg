import { describe, it, expect } from 'vitest'
import { R8D1939, r8d1939Of, r8d1939Line, r8d1939Level, isR8D1939, r8d1939Ids } from '../shared/social/npcR8d1939'

describe('NPC 温和怀', () => {
  it('每人都有温和怀记录', () => {
    for (const key of Object.keys(R8D1939)) {
      const v = r8d1939Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1939Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1939)[0]
    const v = r8d1939Of(key)!
    v.text = '污染'
    expect(r8d1939Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1939Of(bad)).toBeNull()
      expect(r8d1939Line(bad)).toBe('')
      expect(r8d1939Level(bad)).toBe(0)
      expect(isR8D1939(bad)).toBe(false)
    }
  })

  it('r8d1939Ids 与表键一致', () => {
    expect(r8d1939Ids()).toEqual(Object.keys(R8D1939))
  })

  it('r8d1939Level / isR8D1939 一致', () => {
    for (const key of Object.keys(R8D1939)) expect(r8d1939Level(key)).toBe(r8d1939Of(key)!.level)
    const hit = Object.keys(R8D1939).find((k) => r8d1939Level(k) >= 4)!
    expect(isR8D1939(hit)).toBe(true)
    expect(isR8D1939('nope')).toBe(false)
  })

  it('r8d1939Line 含文字', () => {
    const key = Object.keys(R8D1939)[0]
    expect(r8d1939Line(key)).toContain(r8d1939Of(key)!.text)
  })
})
