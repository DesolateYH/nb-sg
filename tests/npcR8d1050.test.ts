import { describe, it, expect } from 'vitest'
import { R8D1050, r8d1050Of, r8d1050Line, r8d1050Level, isR8D1050, r8d1050Ids } from '../shared/social/npcR8d1050'

describe('NPC 世故志', () => {
  it('每人都有世故志记录', () => {
    for (const key of Object.keys(R8D1050)) {
      const v = r8d1050Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1050Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1050)[0]
    const v = r8d1050Of(key)!
    v.text = '污染'
    expect(r8d1050Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1050Of(bad)).toBeNull()
      expect(r8d1050Line(bad)).toBe('')
      expect(r8d1050Level(bad)).toBe(0)
      expect(isR8D1050(bad)).toBe(false)
    }
  })

  it('r8d1050Ids 与表键一致', () => {
    expect(r8d1050Ids()).toEqual(Object.keys(R8D1050))
  })

  it('r8d1050Level / isR8D1050 一致', () => {
    for (const key of Object.keys(R8D1050)) expect(r8d1050Level(key)).toBe(r8d1050Of(key)!.level)
    const hit = Object.keys(R8D1050).find((k) => r8d1050Level(k) >= 5)!
    expect(isR8D1050(hit)).toBe(true)
    expect(isR8D1050('nope')).toBe(false)
  })

  it('r8d1050Line 含文字', () => {
    const key = Object.keys(R8D1050)[0]
    expect(r8d1050Line(key)).toContain(r8d1050Of(key)!.text)
  })
})
