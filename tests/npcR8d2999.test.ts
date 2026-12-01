import { describe, it, expect } from 'vitest'
import { R8D2999, r8d2999Of, r8d2999Line, r8d2999Level, isR8D2999, r8d2999Ids } from '../shared/social/npcR8d2999'

describe('NPC 机智穆', () => {
  it('每人都有机智穆记录', () => {
    for (const key of Object.keys(R8D2999)) {
      const v = r8d2999Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2999Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2999)[0]
    const v = r8d2999Of(key)!
    v.text = '污染'
    expect(r8d2999Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2999Of(bad)).toBeNull()
      expect(r8d2999Line(bad)).toBe('')
      expect(r8d2999Level(bad)).toBe(0)
      expect(isR8D2999(bad)).toBe(false)
    }
  })

  it('r8d2999Ids 与表键一致', () => {
    expect(r8d2999Ids()).toEqual(Object.keys(R8D2999))
  })

  it('r8d2999Level / isR8D2999 一致', () => {
    for (const key of Object.keys(R8D2999)) expect(r8d2999Level(key)).toBe(r8d2999Of(key)!.level)
    const hit = Object.keys(R8D2999).find((k) => r8d2999Level(k) >= 4)!
    expect(isR8D2999(hit)).toBe(true)
    expect(isR8D2999('nope')).toBe(false)
  })

  it('r8d2999Line 含文字', () => {
    const key = Object.keys(R8D2999)[0]
    expect(r8d2999Line(key)).toContain(r8d2999Of(key)!.text)
  })
})
