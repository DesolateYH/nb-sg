import { describe, it, expect } from 'vitest'
import { R8D0130, r8d0130Of, r8d0130Line, r8d0130Level, isR8D0130, r8d0130Ids } from '../shared/social/npcR8d0130'

describe('NPC 诚恳感', () => {
  it('每人都有诚恳感记录', () => {
    for (const key of Object.keys(R8D0130)) {
      const v = r8d0130Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0130Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0130)[0]
    const v = r8d0130Of(key)!
    v.text = '污染'
    expect(r8d0130Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0130Of(bad)).toBeNull()
      expect(r8d0130Line(bad)).toBe('')
      expect(r8d0130Level(bad)).toBe(0)
      expect(isR8D0130(bad)).toBe(false)
    }
  })

  it('r8d0130Ids 与表键一致', () => {
    expect(r8d0130Ids()).toEqual(Object.keys(R8D0130))
  })

  it('r8d0130Level / isR8D0130 一致', () => {
    for (const key of Object.keys(R8D0130)) expect(r8d0130Level(key)).toBe(r8d0130Of(key)!.level)
    const hit = Object.keys(R8D0130).find((k) => r8d0130Level(k) >= 5)!
    expect(isR8D0130(hit)).toBe(true)
    expect(isR8D0130('nope')).toBe(false)
  })

  it('r8d0130Line 含文字', () => {
    const key = Object.keys(R8D0130)[0]
    expect(r8d0130Line(key)).toContain(r8d0130Of(key)!.text)
  })
})
