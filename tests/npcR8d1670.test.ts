import { describe, it, expect } from 'vitest'
import { R8D1670, r8d1670Of, r8d1670Line, r8d1670Level, isR8D1670, r8d1670Ids } from '../shared/social/npcR8d1670'

describe('NPC 无畏识', () => {
  it('每人都有无畏识记录', () => {
    for (const key of Object.keys(R8D1670)) {
      const v = r8d1670Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1670Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1670)[0]
    const v = r8d1670Of(key)!
    v.text = '污染'
    expect(r8d1670Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1670Of(bad)).toBeNull()
      expect(r8d1670Line(bad)).toBe('')
      expect(r8d1670Level(bad)).toBe(0)
      expect(isR8D1670(bad)).toBe(false)
    }
  })

  it('r8d1670Ids 与表键一致', () => {
    expect(r8d1670Ids()).toEqual(Object.keys(R8D1670))
  })

  it('r8d1670Level / isR8D1670 一致', () => {
    for (const key of Object.keys(R8D1670)) expect(r8d1670Level(key)).toBe(r8d1670Of(key)!.level)
    const hit = Object.keys(R8D1670).find((k) => r8d1670Level(k) >= 5)!
    expect(isR8D1670(hit)).toBe(true)
    expect(isR8D1670('nope')).toBe(false)
  })

  it('r8d1670Line 含文字', () => {
    const key = Object.keys(R8D1670)[0]
    expect(r8d1670Line(key)).toContain(r8d1670Of(key)!.text)
  })
})
