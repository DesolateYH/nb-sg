import { describe, it, expect } from 'vitest'
import { R8D2924, r8d2924Of, r8d2924Line, r8d2924Level, isR8D2924, r8d2924Ids } from '../shared/social/npcR8d2924'

describe('NPC 细心穆', () => {
  it('每人都有细心穆记录', () => {
    for (const key of Object.keys(R8D2924)) {
      const v = r8d2924Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2924Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2924)[0]
    const v = r8d2924Of(key)!
    v.text = '污染'
    expect(r8d2924Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2924Of(bad)).toBeNull()
      expect(r8d2924Line(bad)).toBe('')
      expect(r8d2924Level(bad)).toBe(0)
      expect(isR8D2924(bad)).toBe(false)
    }
  })

  it('r8d2924Ids 与表键一致', () => {
    expect(r8d2924Ids()).toEqual(Object.keys(R8D2924))
  })

  it('r8d2924Level / isR8D2924 一致', () => {
    for (const key of Object.keys(R8D2924)) expect(r8d2924Level(key)).toBe(r8d2924Of(key)!.level)
    const hit = Object.keys(R8D2924).find((k) => r8d2924Level(k) >= 4)!
    expect(isR8D2924(hit)).toBe(true)
    expect(isR8D2924('nope')).toBe(false)
  })

  it('r8d2924Line 含文字', () => {
    const key = Object.keys(R8D2924)[0]
    expect(r8d2924Line(key)).toContain(r8d2924Of(key)!.text)
  })
})
