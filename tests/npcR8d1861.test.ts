import { describe, it, expect } from 'vitest'
import { R8D1861, r8d1861Of, r8d1861Line, r8d1861Level, isR8D1861, r8d1861Ids } from '../shared/social/npcR8d1861'

describe('NPC 幽默格', () => {
  it('每人都有幽默格记录', () => {
    for (const key of Object.keys(R8D1861)) {
      const v = r8d1861Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1861Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1861)[0]
    const v = r8d1861Of(key)!
    v.text = '污染'
    expect(r8d1861Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1861Of(bad)).toBeNull()
      expect(r8d1861Line(bad)).toBe('')
      expect(r8d1861Level(bad)).toBe(0)
      expect(isR8D1861(bad)).toBe(false)
    }
  })

  it('r8d1861Ids 与表键一致', () => {
    expect(r8d1861Ids()).toEqual(Object.keys(R8D1861))
  })

  it('r8d1861Level / isR8D1861 一致', () => {
    for (const key of Object.keys(R8D1861)) expect(r8d1861Level(key)).toBe(r8d1861Of(key)!.level)
    const hit = Object.keys(R8D1861).find((k) => r8d1861Level(k) >= 1)!
    expect(isR8D1861(hit)).toBe(true)
    expect(isR8D1861('nope')).toBe(false)
  })

  it('r8d1861Line 含文字', () => {
    const key = Object.keys(R8D1861)[0]
    expect(r8d1861Line(key)).toContain(r8d1861Of(key)!.text)
  })
})
