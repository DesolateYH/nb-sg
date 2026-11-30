import { describe, it, expect } from 'vitest'
import { R8D2084, r8d2084Of, r8d2084Line, r8d2084Level, isR8D2084, r8d2084Ids } from '../shared/social/npcR8d2084'

describe('NPC 朴素风', () => {
  it('每人都有朴素风记录', () => {
    for (const key of Object.keys(R8D2084)) {
      const v = r8d2084Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2084Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2084)[0]
    const v = r8d2084Of(key)!
    v.text = '污染'
    expect(r8d2084Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2084Of(bad)).toBeNull()
      expect(r8d2084Line(bad)).toBe('')
      expect(r8d2084Level(bad)).toBe(0)
      expect(isR8D2084(bad)).toBe(false)
    }
  })

  it('r8d2084Ids 与表键一致', () => {
    expect(r8d2084Ids()).toEqual(Object.keys(R8D2084))
  })

  it('r8d2084Level / isR8D2084 一致', () => {
    for (const key of Object.keys(R8D2084)) expect(r8d2084Level(key)).toBe(r8d2084Of(key)!.level)
    const hit = Object.keys(R8D2084).find((k) => r8d2084Level(k) >= 4)!
    expect(isR8D2084(hit)).toBe(true)
    expect(isR8D2084('nope')).toBe(false)
  })

  it('r8d2084Line 含文字', () => {
    const key = Object.keys(R8D2084)[0]
    expect(r8d2084Line(key)).toContain(r8d2084Of(key)!.text)
  })
})
