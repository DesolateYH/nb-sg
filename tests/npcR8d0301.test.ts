import { describe, it, expect } from 'vitest'
import { R8D0301, r8d0301Of, r8d0301Line, r8d0301Level, isR8D0301, r8d0301Ids } from '../shared/social/npcR8d0301'

describe('NPC 聪慧心', () => {
  it('每人都有聪慧心记录', () => {
    for (const key of Object.keys(R8D0301)) {
      const v = r8d0301Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0301Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0301)[0]
    const v = r8d0301Of(key)!
    v.text = '污染'
    expect(r8d0301Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0301Of(bad)).toBeNull()
      expect(r8d0301Line(bad)).toBe('')
      expect(r8d0301Level(bad)).toBe(0)
      expect(isR8D0301(bad)).toBe(false)
    }
  })

  it('r8d0301Ids 与表键一致', () => {
    expect(r8d0301Ids()).toEqual(Object.keys(R8D0301))
  })

  it('r8d0301Level / isR8D0301 一致', () => {
    for (const key of Object.keys(R8D0301)) expect(r8d0301Level(key)).toBe(r8d0301Of(key)!.level)
    const hit = Object.keys(R8D0301).find((k) => r8d0301Level(k) >= 1)!
    expect(isR8D0301(hit)).toBe(true)
    expect(isR8D0301('nope')).toBe(false)
  })

  it('r8d0301Line 含文字', () => {
    const key = Object.keys(R8D0301)[0]
    expect(r8d0301Line(key)).toContain(r8d0301Of(key)!.text)
  })
})
