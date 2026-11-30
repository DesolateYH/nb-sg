import { describe, it, expect } from 'vitest'
import { R8D1089, r8d1089Of, r8d1089Line, r8d1089Level, isR8D1089, r8d1089Ids } from '../shared/social/npcR8d1089'

describe('NPC 守信志', () => {
  it('每人都有守信志记录', () => {
    for (const key of Object.keys(R8D1089)) {
      const v = r8d1089Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1089Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1089)[0]
    const v = r8d1089Of(key)!
    v.text = '污染'
    expect(r8d1089Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1089Of(bad)).toBeNull()
      expect(r8d1089Line(bad)).toBe('')
      expect(r8d1089Level(bad)).toBe(0)
      expect(isR8D1089(bad)).toBe(false)
    }
  })

  it('r8d1089Ids 与表键一致', () => {
    expect(r8d1089Ids()).toEqual(Object.keys(R8D1089))
  })

  it('r8d1089Level / isR8D1089 一致', () => {
    for (const key of Object.keys(R8D1089)) expect(r8d1089Level(key)).toBe(r8d1089Of(key)!.level)
    const hit = Object.keys(R8D1089).find((k) => r8d1089Level(k) >= 4)!
    expect(isR8D1089(hit)).toBe(true)
    expect(isR8D1089('nope')).toBe(false)
  })

  it('r8d1089Line 含文字', () => {
    const key = Object.keys(R8D1089)[0]
    expect(r8d1089Line(key)).toContain(r8d1089Of(key)!.text)
  })
})
