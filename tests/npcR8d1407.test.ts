import { describe, it, expect } from 'vitest'
import { R8D1407, r8d1407Of, r8d1407Line, r8d1407Level, isR8D1407, r8d1407Ids } from '../shared/social/npcR8d1407'

describe('NPC 坚毅思', () => {
  it('每人都有坚毅思记录', () => {
    for (const key of Object.keys(R8D1407)) {
      const v = r8d1407Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1407Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1407)[0]
    const v = r8d1407Of(key)!
    v.text = '污染'
    expect(r8d1407Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1407Of(bad)).toBeNull()
      expect(r8d1407Line(bad)).toBe('')
      expect(r8d1407Level(bad)).toBe(0)
      expect(isR8D1407(bad)).toBe(false)
    }
  })

  it('r8d1407Ids 与表键一致', () => {
    expect(r8d1407Ids()).toEqual(Object.keys(R8D1407))
  })

  it('r8d1407Level / isR8D1407 一致', () => {
    for (const key of Object.keys(R8D1407)) expect(r8d1407Level(key)).toBe(r8d1407Of(key)!.level)
    const hit = Object.keys(R8D1407).find((k) => r8d1407Level(k) >= 2)!
    expect(isR8D1407(hit)).toBe(true)
    expect(isR8D1407('nope')).toBe(false)
  })

  it('r8d1407Line 含文字', () => {
    const key = Object.keys(R8D1407)[0]
    expect(r8d1407Line(key)).toContain(r8d1407Of(key)!.text)
  })
})
