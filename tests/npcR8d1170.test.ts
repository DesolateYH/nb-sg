import { describe, it, expect } from 'vitest'
import { R8D1170, r8d1170Of, r8d1170Line, r8d1170Level, isR8D1170, r8d1170Ids } from '../shared/social/npcR8d1170'

describe('NPC 无畏情', () => {
  it('每人都有无畏情记录', () => {
    for (const key of Object.keys(R8D1170)) {
      const v = r8d1170Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1170Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1170)[0]
    const v = r8d1170Of(key)!
    v.text = '污染'
    expect(r8d1170Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1170Of(bad)).toBeNull()
      expect(r8d1170Line(bad)).toBe('')
      expect(r8d1170Level(bad)).toBe(0)
      expect(isR8D1170(bad)).toBe(false)
    }
  })

  it('r8d1170Ids 与表键一致', () => {
    expect(r8d1170Ids()).toEqual(Object.keys(R8D1170))
  })

  it('r8d1170Level / isR8D1170 一致', () => {
    for (const key of Object.keys(R8D1170)) expect(r8d1170Level(key)).toBe(r8d1170Of(key)!.level)
    const hit = Object.keys(R8D1170).find((k) => r8d1170Level(k) >= 5)!
    expect(isR8D1170(hit)).toBe(true)
    expect(isR8D1170('nope')).toBe(false)
  })

  it('r8d1170Line 含文字', () => {
    const key = Object.keys(R8D1170)[0]
    expect(r8d1170Line(key)).toContain(r8d1170Of(key)!.text)
  })
})
