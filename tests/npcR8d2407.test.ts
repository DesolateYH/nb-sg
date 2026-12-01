import { describe, it, expect } from 'vitest'
import { R8D2407, r8d2407Of, r8d2407Line, r8d2407Level, isR8D2407, r8d2407Ids } from '../shared/social/npcR8d2407'

describe('NPC 坚毅魄', () => {
  it('每人都有坚毅魄记录', () => {
    for (const key of Object.keys(R8D2407)) {
      const v = r8d2407Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2407Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2407)[0]
    const v = r8d2407Of(key)!
    v.text = '污染'
    expect(r8d2407Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2407Of(bad)).toBeNull()
      expect(r8d2407Line(bad)).toBe('')
      expect(r8d2407Level(bad)).toBe(0)
      expect(isR8D2407(bad)).toBe(false)
    }
  })

  it('r8d2407Ids 与表键一致', () => {
    expect(r8d2407Ids()).toEqual(Object.keys(R8D2407))
  })

  it('r8d2407Level / isR8D2407 一致', () => {
    for (const key of Object.keys(R8D2407)) expect(r8d2407Level(key)).toBe(r8d2407Of(key)!.level)
    const hit = Object.keys(R8D2407).find((k) => r8d2407Level(k) >= 2)!
    expect(isR8D2407(hit)).toBe(true)
    expect(isR8D2407('nope')).toBe(false)
  })

  it('r8d2407Line 含文字', () => {
    const key = Object.keys(R8D2407)[0]
    expect(r8d2407Line(key)).toContain(r8d2407Of(key)!.text)
  })
})
