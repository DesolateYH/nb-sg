import { describe, it, expect } from 'vitest'
import { R8D2670, r8d2670Of, r8d2670Line, r8d2670Level, isR8D2670, r8d2670Ids } from '../shared/social/npcR8d2670'

describe('NPC 无畏韧', () => {
  it('每人都有无畏韧记录', () => {
    for (const key of Object.keys(R8D2670)) {
      const v = r8d2670Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2670Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2670)[0]
    const v = r8d2670Of(key)!
    v.text = '污染'
    expect(r8d2670Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2670Of(bad)).toBeNull()
      expect(r8d2670Line(bad)).toBe('')
      expect(r8d2670Level(bad)).toBe(0)
      expect(isR8D2670(bad)).toBe(false)
    }
  })

  it('r8d2670Ids 与表键一致', () => {
    expect(r8d2670Ids()).toEqual(Object.keys(R8D2670))
  })

  it('r8d2670Level / isR8D2670 一致', () => {
    for (const key of Object.keys(R8D2670)) expect(r8d2670Level(key)).toBe(r8d2670Of(key)!.level)
    const hit = Object.keys(R8D2670).find((k) => r8d2670Level(k) >= 5)!
    expect(isR8D2670(hit)).toBe(true)
    expect(isR8D2670('nope')).toBe(false)
  })

  it('r8d2670Line 含文字', () => {
    const key = Object.keys(R8D2670)[0]
    expect(r8d2670Line(key)).toContain(r8d2670Of(key)!.text)
  })
})
