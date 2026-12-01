import { describe, it, expect } from 'vitest'
import { R8D2293, r8d2293Of, r8d2293Line, r8d2293Level, isR8D2293, r8d2293Ids } from '../shared/social/npcR8d2293'

describe('NPC 无私态', () => {
  it('每人都有无私态记录', () => {
    for (const key of Object.keys(R8D2293)) {
      const v = r8d2293Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2293Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2293)[0]
    const v = r8d2293Of(key)!
    v.text = '污染'
    expect(r8d2293Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2293Of(bad)).toBeNull()
      expect(r8d2293Line(bad)).toBe('')
      expect(r8d2293Level(bad)).toBe(0)
      expect(isR8D2293(bad)).toBe(false)
    }
  })

  it('r8d2293Ids 与表键一致', () => {
    expect(r8d2293Ids()).toEqual(Object.keys(R8D2293))
  })

  it('r8d2293Level / isR8D2293 一致', () => {
    for (const key of Object.keys(R8D2293)) expect(r8d2293Level(key)).toBe(r8d2293Of(key)!.level)
    const hit = Object.keys(R8D2293).find((k) => r8d2293Level(k) >= 3)!
    expect(isR8D2293(hit)).toBe(true)
    expect(isR8D2293('nope')).toBe(false)
  })

  it('r8d2293Line 含文字', () => {
    const key = Object.keys(R8D2293)[0]
    expect(r8d2293Line(key)).toContain(r8d2293Of(key)!.text)
  })
})
