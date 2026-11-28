import { describe, it, expect } from 'vitest'
import { R8D0295, r8d0295Of, r8d0295Line, r8d0295Level, isR8D0295, r8d0295Ids } from '../shared/social/npcR8d0295'

describe('NPC 大方性', () => {
  it('每人都有大方性记录', () => {
    for (const key of Object.keys(R8D0295)) {
      const v = r8d0295Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0295Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0295)[0]
    const v = r8d0295Of(key)!
    v.text = '污染'
    expect(r8d0295Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0295Of(bad)).toBeNull()
      expect(r8d0295Line(bad)).toBe('')
      expect(r8d0295Level(bad)).toBe(0)
      expect(isR8D0295(bad)).toBe(false)
    }
  })

  it('r8d0295Ids 与表键一致', () => {
    expect(r8d0295Ids()).toEqual(Object.keys(R8D0295))
  })

  it('r8d0295Level / isR8D0295 一致', () => {
    for (const key of Object.keys(R8D0295)) expect(r8d0295Level(key)).toBe(r8d0295Of(key)!.level)
    const hit = Object.keys(R8D0295).find((k) => r8d0295Level(k) >= 5)!
    expect(isR8D0295(hit)).toBe(true)
    expect(isR8D0295('nope')).toBe(false)
  })

  it('r8d0295Line 含文字', () => {
    const key = Object.keys(R8D0295)[0]
    expect(r8d0295Line(key)).toContain(r8d0295Of(key)!.text)
  })
})
