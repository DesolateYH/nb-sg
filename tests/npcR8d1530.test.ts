import { describe, it, expect } from 'vitest'
import { R8D1530, r8d1530Of, r8d1530Line, r8d1530Level, isR8D1530, r8d1530Ids } from '../shared/social/npcR8d1530'

describe('NPC 诚恳见', () => {
  it('每人都有诚恳见记录', () => {
    for (const key of Object.keys(R8D1530)) {
      const v = r8d1530Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1530Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1530)[0]
    const v = r8d1530Of(key)!
    v.text = '污染'
    expect(r8d1530Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1530Of(bad)).toBeNull()
      expect(r8d1530Line(bad)).toBe('')
      expect(r8d1530Level(bad)).toBe(0)
      expect(isR8D1530(bad)).toBe(false)
    }
  })

  it('r8d1530Ids 与表键一致', () => {
    expect(r8d1530Ids()).toEqual(Object.keys(R8D1530))
  })

  it('r8d1530Level / isR8D1530 一致', () => {
    for (const key of Object.keys(R8D1530)) expect(r8d1530Level(key)).toBe(r8d1530Of(key)!.level)
    const hit = Object.keys(R8D1530).find((k) => r8d1530Level(k) >= 5)!
    expect(isR8D1530(hit)).toBe(true)
    expect(isR8D1530('nope')).toBe(false)
  })

  it('r8d1530Line 含文字', () => {
    const key = Object.keys(R8D1530)[0]
    expect(r8d1530Line(key)).toContain(r8d1530Of(key)!.text)
  })
})
