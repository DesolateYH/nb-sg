import { describe, it, expect } from 'vitest'
import { R8D1073, r8d1073Of, r8d1073Line, r8d1073Level, isR8D1073, r8d1073Ids } from '../shared/social/npcR8d1073'

describe('NPC 豪迈志', () => {
  it('每人都有豪迈志记录', () => {
    for (const key of Object.keys(R8D1073)) {
      const v = r8d1073Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1073Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1073)[0]
    const v = r8d1073Of(key)!
    v.text = '污染'
    expect(r8d1073Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1073Of(bad)).toBeNull()
      expect(r8d1073Line(bad)).toBe('')
      expect(r8d1073Level(bad)).toBe(0)
      expect(isR8D1073(bad)).toBe(false)
    }
  })

  it('r8d1073Ids 与表键一致', () => {
    expect(r8d1073Ids()).toEqual(Object.keys(R8D1073))
  })

  it('r8d1073Level / isR8D1073 一致', () => {
    for (const key of Object.keys(R8D1073)) expect(r8d1073Level(key)).toBe(r8d1073Of(key)!.level)
    const hit = Object.keys(R8D1073).find((k) => r8d1073Level(k) >= 3)!
    expect(isR8D1073(hit)).toBe(true)
    expect(isR8D1073('nope')).toBe(false)
  })

  it('r8d1073Line 含文字', () => {
    const key = Object.keys(R8D1073)[0]
    expect(r8d1073Line(key)).toContain(r8d1073Of(key)!.text)
  })
})
