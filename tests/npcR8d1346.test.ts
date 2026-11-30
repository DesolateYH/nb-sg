import { describe, it, expect } from 'vitest'
import { R8D1346, r8d1346Of, r8d1346Line, r8d1346Level, isR8D1346, r8d1346Ids } from '../shared/social/npcR8d1346'

describe('NPC 机警念', () => {
  it('每人都有机警念记录', () => {
    for (const key of Object.keys(R8D1346)) {
      const v = r8d1346Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1346Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1346)[0]
    const v = r8d1346Of(key)!
    v.text = '污染'
    expect(r8d1346Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1346Of(bad)).toBeNull()
      expect(r8d1346Line(bad)).toBe('')
      expect(r8d1346Level(bad)).toBe(0)
      expect(isR8D1346(bad)).toBe(false)
    }
  })

  it('r8d1346Ids 与表键一致', () => {
    expect(r8d1346Ids()).toEqual(Object.keys(R8D1346))
  })

  it('r8d1346Level / isR8D1346 一致', () => {
    for (const key of Object.keys(R8D1346)) expect(r8d1346Level(key)).toBe(r8d1346Of(key)!.level)
    const hit = Object.keys(R8D1346).find((k) => r8d1346Level(k) >= 1)!
    expect(isR8D1346(hit)).toBe(true)
    expect(isR8D1346('nope')).toBe(false)
  })

  it('r8d1346Line 含文字', () => {
    const key = Object.keys(R8D1346)[0]
    expect(r8d1346Line(key)).toContain(r8d1346Of(key)!.text)
  })
})
