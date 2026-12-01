import { describe, it, expect } from 'vitest'
import { R8D2950, r8d2950Of, r8d2950Line, r8d2950Level, isR8D2950, r8d2950Ids } from '../shared/social/npcR8d2950'

describe('NPC 世故穆', () => {
  it('每人都有世故穆记录', () => {
    for (const key of Object.keys(R8D2950)) {
      const v = r8d2950Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2950Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2950)[0]
    const v = r8d2950Of(key)!
    v.text = '污染'
    expect(r8d2950Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2950Of(bad)).toBeNull()
      expect(r8d2950Line(bad)).toBe('')
      expect(r8d2950Level(bad)).toBe(0)
      expect(isR8D2950(bad)).toBe(false)
    }
  })

  it('r8d2950Ids 与表键一致', () => {
    expect(r8d2950Ids()).toEqual(Object.keys(R8D2950))
  })

  it('r8d2950Level / isR8D2950 一致', () => {
    for (const key of Object.keys(R8D2950)) expect(r8d2950Level(key)).toBe(r8d2950Of(key)!.level)
    const hit = Object.keys(R8D2950).find((k) => r8d2950Level(k) >= 5)!
    expect(isR8D2950(hit)).toBe(true)
    expect(isR8D2950('nope')).toBe(false)
  })

  it('r8d2950Line 含文字', () => {
    const key = Object.keys(R8D2950)[0]
    expect(r8d2950Line(key)).toContain(r8d2950Of(key)!.text)
  })
})
