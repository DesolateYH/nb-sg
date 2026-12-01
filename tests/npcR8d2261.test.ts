import { describe, it, expect } from 'vitest'
import { R8D2261, r8d2261Of, r8d2261Line, r8d2261Level, isR8D2261, r8d2261Ids } from '../shared/social/npcR8d2261'

describe('NPC 幽默态', () => {
  it('每人都有幽默态记录', () => {
    for (const key of Object.keys(R8D2261)) {
      const v = r8d2261Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2261Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2261)[0]
    const v = r8d2261Of(key)!
    v.text = '污染'
    expect(r8d2261Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2261Of(bad)).toBeNull()
      expect(r8d2261Line(bad)).toBe('')
      expect(r8d2261Level(bad)).toBe(0)
      expect(isR8D2261(bad)).toBe(false)
    }
  })

  it('r8d2261Ids 与表键一致', () => {
    expect(r8d2261Ids()).toEqual(Object.keys(R8D2261))
  })

  it('r8d2261Level / isR8D2261 一致', () => {
    for (const key of Object.keys(R8D2261)) expect(r8d2261Level(key)).toBe(r8d2261Of(key)!.level)
    const hit = Object.keys(R8D2261).find((k) => r8d2261Level(k) >= 1)!
    expect(isR8D2261(hit)).toBe(true)
    expect(isR8D2261('nope')).toBe(false)
  })

  it('r8d2261Line 含文字', () => {
    const key = Object.keys(R8D2261)[0]
    expect(r8d2261Line(key)).toContain(r8d2261Of(key)!.text)
  })
})
