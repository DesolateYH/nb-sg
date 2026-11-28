import { describe, it, expect } from 'vitest'
import { R8D0050, r8d0050Of, r8d0050Line, r8d0050Level, isR8D0050, r8d0050Ids } from '../shared/social/npcR8d0050'

describe('NPC 世故度', () => {
  it('每人都有世故度记录', () => {
    for (const key of Object.keys(R8D0050)) {
      const v = r8d0050Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0050Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0050)[0]
    const v = r8d0050Of(key)!
    v.text = '污染'
    expect(r8d0050Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0050Of(bad)).toBeNull()
      expect(r8d0050Line(bad)).toBe('')
      expect(r8d0050Level(bad)).toBe(0)
      expect(isR8D0050(bad)).toBe(false)
    }
  })

  it('r8d0050Ids 与表键一致', () => {
    expect(r8d0050Ids()).toEqual(Object.keys(R8D0050))
  })

  it('r8d0050Level / isR8D0050 一致', () => {
    for (const key of Object.keys(R8D0050)) expect(r8d0050Level(key)).toBe(r8d0050Of(key)!.level)
    const hit = Object.keys(R8D0050).find((k) => r8d0050Level(k) >= 5)!
    expect(isR8D0050(hit)).toBe(true)
    expect(isR8D0050('nope')).toBe(false)
  })

  it('r8d0050Line 含文字', () => {
    const key = Object.keys(R8D0050)[0]
    expect(r8d0050Line(key)).toContain(r8d0050Of(key)!.text)
  })
})
