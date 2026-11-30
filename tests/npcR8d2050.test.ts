import { describe, it, expect } from 'vitest'
import { R8D2050, r8d2050Of, r8d2050Line, r8d2050Level, isR8D2050, r8d2050Ids } from '../shared/social/npcR8d2050'

describe('NPC 世故风', () => {
  it('每人都有世故风记录', () => {
    for (const key of Object.keys(R8D2050)) {
      const v = r8d2050Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2050Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2050)[0]
    const v = r8d2050Of(key)!
    v.text = '污染'
    expect(r8d2050Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2050Of(bad)).toBeNull()
      expect(r8d2050Line(bad)).toBe('')
      expect(r8d2050Level(bad)).toBe(0)
      expect(isR8D2050(bad)).toBe(false)
    }
  })

  it('r8d2050Ids 与表键一致', () => {
    expect(r8d2050Ids()).toEqual(Object.keys(R8D2050))
  })

  it('r8d2050Level / isR8D2050 一致', () => {
    for (const key of Object.keys(R8D2050)) expect(r8d2050Level(key)).toBe(r8d2050Of(key)!.level)
    const hit = Object.keys(R8D2050).find((k) => r8d2050Level(k) >= 5)!
    expect(isR8D2050(hit)).toBe(true)
    expect(isR8D2050('nope')).toBe(false)
  })

  it('r8d2050Line 含文字', () => {
    const key = Object.keys(R8D2050)[0]
    expect(r8d2050Line(key)).toContain(r8d2050Of(key)!.text)
  })
})
