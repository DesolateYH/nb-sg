import { describe, it, expect } from 'vitest'
import { R8D2530, r8d2530Of, r8d2530Line, r8d2530Level, isR8D2530, r8d2530Ids } from '../shared/social/npcR8d2530'

describe('NPC 诚恳锐', () => {
  it('每人都有诚恳锐记录', () => {
    for (const key of Object.keys(R8D2530)) {
      const v = r8d2530Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2530Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2530)[0]
    const v = r8d2530Of(key)!
    v.text = '污染'
    expect(r8d2530Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2530Of(bad)).toBeNull()
      expect(r8d2530Line(bad)).toBe('')
      expect(r8d2530Level(bad)).toBe(0)
      expect(isR8D2530(bad)).toBe(false)
    }
  })

  it('r8d2530Ids 与表键一致', () => {
    expect(r8d2530Ids()).toEqual(Object.keys(R8D2530))
  })

  it('r8d2530Level / isR8D2530 一致', () => {
    for (const key of Object.keys(R8D2530)) expect(r8d2530Level(key)).toBe(r8d2530Of(key)!.level)
    const hit = Object.keys(R8D2530).find((k) => r8d2530Level(k) >= 5)!
    expect(isR8D2530(hit)).toBe(true)
    expect(isR8D2530('nope')).toBe(false)
  })

  it('r8d2530Line 含文字', () => {
    const key = Object.keys(R8D2530)[0]
    expect(r8d2530Line(key)).toContain(r8d2530Of(key)!.text)
  })
})
