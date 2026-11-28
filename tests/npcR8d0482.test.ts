import { describe, it, expect } from 'vitest'
import { R8D0482, r8d0482Of, r8d0482Line, r8d0482Level, isR8D0482, r8d0482Ids } from '../shared/social/npcR8d0482'

describe('NPC 周到气', () => {
  it('每人都有周到气记录', () => {
    for (const key of Object.keys(R8D0482)) {
      const v = r8d0482Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0482Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0482)[0]
    const v = r8d0482Of(key)!
    v.text = '污染'
    expect(r8d0482Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0482Of(bad)).toBeNull()
      expect(r8d0482Line(bad)).toBe('')
      expect(r8d0482Level(bad)).toBe(0)
      expect(isR8D0482(bad)).toBe(false)
    }
  })

  it('r8d0482Ids 与表键一致', () => {
    expect(r8d0482Ids()).toEqual(Object.keys(R8D0482))
  })

  it('r8d0482Level / isR8D0482 一致', () => {
    for (const key of Object.keys(R8D0482)) expect(r8d0482Level(key)).toBe(r8d0482Of(key)!.level)
    const hit = Object.keys(R8D0482).find((k) => r8d0482Level(k) >= 2)!
    expect(isR8D0482(hit)).toBe(true)
    expect(isR8D0482('nope')).toBe(false)
  })

  it('r8d0482Line 含文字', () => {
    const key = Object.keys(R8D0482)[0]
    expect(r8d0482Line(key)).toContain(r8d0482Of(key)!.text)
  })
})
