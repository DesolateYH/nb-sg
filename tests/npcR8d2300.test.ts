import { describe, it, expect } from 'vitest'
import { R8D2300, r8d2300Of, r8d2300Line, r8d2300Level, isR8D2300, r8d2300Ids } from '../shared/social/npcR8d2300'

describe('NPC 灵巧态', () => {
  it('每人都有灵巧态记录', () => {
    for (const key of Object.keys(R8D2300)) {
      const v = r8d2300Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2300Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2300)[0]
    const v = r8d2300Of(key)!
    v.text = '污染'
    expect(r8d2300Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2300Of(bad)).toBeNull()
      expect(r8d2300Line(bad)).toBe('')
      expect(r8d2300Level(bad)).toBe(0)
      expect(isR8D2300(bad)).toBe(false)
    }
  })

  it('r8d2300Ids 与表键一致', () => {
    expect(r8d2300Ids()).toEqual(Object.keys(R8D2300))
  })

  it('r8d2300Level / isR8D2300 一致', () => {
    for (const key of Object.keys(R8D2300)) expect(r8d2300Level(key)).toBe(r8d2300Of(key)!.level)
    const hit = Object.keys(R8D2300).find((k) => r8d2300Level(k) >= 5)!
    expect(isR8D2300(hit)).toBe(true)
    expect(isR8D2300('nope')).toBe(false)
  })

  it('r8d2300Line 含文字', () => {
    const key = Object.keys(R8D2300)[0]
    expect(r8d2300Line(key)).toContain(r8d2300Of(key)!.text)
  })
})
