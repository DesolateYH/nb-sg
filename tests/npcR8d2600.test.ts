import { describe, it, expect } from 'vitest'
import { R8D2600, r8d2600Of, r8d2600Line, r8d2600Level, isR8D2600, r8d2600Ids } from '../shared/social/npcR8d2600'

describe('NPC 灵巧锐', () => {
  it('每人都有灵巧锐记录', () => {
    for (const key of Object.keys(R8D2600)) {
      const v = r8d2600Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2600Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2600)[0]
    const v = r8d2600Of(key)!
    v.text = '污染'
    expect(r8d2600Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2600Of(bad)).toBeNull()
      expect(r8d2600Line(bad)).toBe('')
      expect(r8d2600Level(bad)).toBe(0)
      expect(isR8D2600(bad)).toBe(false)
    }
  })

  it('r8d2600Ids 与表键一致', () => {
    expect(r8d2600Ids()).toEqual(Object.keys(R8D2600))
  })

  it('r8d2600Level / isR8D2600 一致', () => {
    for (const key of Object.keys(R8D2600)) expect(r8d2600Level(key)).toBe(r8d2600Of(key)!.level)
    const hit = Object.keys(R8D2600).find((k) => r8d2600Level(k) >= 5)!
    expect(isR8D2600(hit)).toBe(true)
    expect(isR8D2600('nope')).toBe(false)
  })

  it('r8d2600Line 含文字', () => {
    const key = Object.keys(R8D2600)[0]
    expect(r8d2600Line(key)).toContain(r8d2600Of(key)!.text)
  })
})
