import { describe, it, expect } from 'vitest'
import { R8D0670, r8d0670Of, r8d0670Line, r8d0670Level, isR8D0670, r8d0670Ids } from '../shared/social/npcR8d0670'

describe('NPC 无畏韵', () => {
  it('每人都有无畏韵记录', () => {
    for (const key of Object.keys(R8D0670)) {
      const v = r8d0670Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0670Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0670)[0]
    const v = r8d0670Of(key)!
    v.text = '污染'
    expect(r8d0670Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0670Of(bad)).toBeNull()
      expect(r8d0670Line(bad)).toBe('')
      expect(r8d0670Level(bad)).toBe(0)
      expect(isR8D0670(bad)).toBe(false)
    }
  })

  it('r8d0670Ids 与表键一致', () => {
    expect(r8d0670Ids()).toEqual(Object.keys(R8D0670))
  })

  it('r8d0670Level / isR8D0670 一致', () => {
    for (const key of Object.keys(R8D0670)) expect(r8d0670Level(key)).toBe(r8d0670Of(key)!.level)
    const hit = Object.keys(R8D0670).find((k) => r8d0670Level(k) >= 5)!
    expect(isR8D0670(hit)).toBe(true)
    expect(isR8D0670('nope')).toBe(false)
  })

  it('r8d0670Line 含文字', () => {
    const key = Object.keys(R8D0670)[0]
    expect(r8d0670Line(key)).toContain(r8d0670Of(key)!.text)
  })
})
