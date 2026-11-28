import { describe, it, expect } from 'vitest'
import { R8D0530, r8d0530Of, r8d0530Line, r8d0530Level, isR8D0530, r8d0530Ids } from '../shared/social/npcR8d0530'

describe('NPC 诚恳神', () => {
  it('每人都有诚恳神记录', () => {
    for (const key of Object.keys(R8D0530)) {
      const v = r8d0530Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0530Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0530)[0]
    const v = r8d0530Of(key)!
    v.text = '污染'
    expect(r8d0530Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0530Of(bad)).toBeNull()
      expect(r8d0530Line(bad)).toBe('')
      expect(r8d0530Level(bad)).toBe(0)
      expect(isR8D0530(bad)).toBe(false)
    }
  })

  it('r8d0530Ids 与表键一致', () => {
    expect(r8d0530Ids()).toEqual(Object.keys(R8D0530))
  })

  it('r8d0530Level / isR8D0530 一致', () => {
    for (const key of Object.keys(R8D0530)) expect(r8d0530Level(key)).toBe(r8d0530Of(key)!.level)
    const hit = Object.keys(R8D0530).find((k) => r8d0530Level(k) >= 5)!
    expect(isR8D0530(hit)).toBe(true)
    expect(isR8D0530('nope')).toBe(false)
  })

  it('r8d0530Line 含文字', () => {
    const key = Object.keys(R8D0530)[0]
    expect(r8d0530Line(key)).toContain(r8d0530Of(key)!.text)
  })
})
