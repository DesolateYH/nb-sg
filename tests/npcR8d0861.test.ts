import { describe, it, expect } from 'vitest'
import { R8D0861, r8d0861Of, r8d0861Line, r8d0861Level, isR8D0861, r8d0861Ids } from '../shared/social/npcR8d0861'

describe('NPC 幽默胆', () => {
  it('每人都有幽默胆记录', () => {
    for (const key of Object.keys(R8D0861)) {
      const v = r8d0861Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0861Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0861)[0]
    const v = r8d0861Of(key)!
    v.text = '污染'
    expect(r8d0861Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0861Of(bad)).toBeNull()
      expect(r8d0861Line(bad)).toBe('')
      expect(r8d0861Level(bad)).toBe(0)
      expect(isR8D0861(bad)).toBe(false)
    }
  })

  it('r8d0861Ids 与表键一致', () => {
    expect(r8d0861Ids()).toEqual(Object.keys(R8D0861))
  })

  it('r8d0861Level / isR8D0861 一致', () => {
    for (const key of Object.keys(R8D0861)) expect(r8d0861Level(key)).toBe(r8d0861Of(key)!.level)
    const hit = Object.keys(R8D0861).find((k) => r8d0861Level(k) >= 1)!
    expect(isR8D0861(hit)).toBe(true)
    expect(isR8D0861('nope')).toBe(false)
  })

  it('r8d0861Line 含文字', () => {
    const key = Object.keys(R8D0861)[0]
    expect(r8d0861Line(key)).toContain(r8d0861Of(key)!.text)
  })
})
