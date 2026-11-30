import { describe, it, expect } from 'vitest'
import { R8D1301, r8d1301Of, r8d1301Line, r8d1301Level, isR8D1301, r8d1301Ids } from '../shared/social/npcR8d1301'

describe('NPC 聪慧念', () => {
  it('每人都有聪慧念记录', () => {
    for (const key of Object.keys(R8D1301)) {
      const v = r8d1301Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1301Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1301)[0]
    const v = r8d1301Of(key)!
    v.text = '污染'
    expect(r8d1301Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1301Of(bad)).toBeNull()
      expect(r8d1301Line(bad)).toBe('')
      expect(r8d1301Level(bad)).toBe(0)
      expect(isR8D1301(bad)).toBe(false)
    }
  })

  it('r8d1301Ids 与表键一致', () => {
    expect(r8d1301Ids()).toEqual(Object.keys(R8D1301))
  })

  it('r8d1301Level / isR8D1301 一致', () => {
    for (const key of Object.keys(R8D1301)) expect(r8d1301Level(key)).toBe(r8d1301Of(key)!.level)
    const hit = Object.keys(R8D1301).find((k) => r8d1301Level(k) >= 1)!
    expect(isR8D1301(hit)).toBe(true)
    expect(isR8D1301('nope')).toBe(false)
  })

  it('r8d1301Line 含文字', () => {
    const key = Object.keys(R8D1301)[0]
    expect(r8d1301Line(key)).toContain(r8d1301Of(key)!.text)
  })
})
