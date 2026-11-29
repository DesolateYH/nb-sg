import { describe, it, expect } from 'vitest'
import { R8D0687, r8d0687Of, r8d0687Line, r8d0687Level, isR8D0687, r8d0687Ids } from '../shared/social/npcR8d0687'

describe('NPC 廉洁韵', () => {
  it('每人都有廉洁韵记录', () => {
    for (const key of Object.keys(R8D0687)) {
      const v = r8d0687Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0687Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0687)[0]
    const v = r8d0687Of(key)!
    v.text = '污染'
    expect(r8d0687Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0687Of(bad)).toBeNull()
      expect(r8d0687Line(bad)).toBe('')
      expect(r8d0687Level(bad)).toBe(0)
      expect(isR8D0687(bad)).toBe(false)
    }
  })

  it('r8d0687Ids 与表键一致', () => {
    expect(r8d0687Ids()).toEqual(Object.keys(R8D0687))
  })

  it('r8d0687Level / isR8D0687 一致', () => {
    for (const key of Object.keys(R8D0687)) expect(r8d0687Level(key)).toBe(r8d0687Of(key)!.level)
    const hit = Object.keys(R8D0687).find((k) => r8d0687Level(k) >= 2)!
    expect(isR8D0687(hit)).toBe(true)
    expect(isR8D0687('nope')).toBe(false)
  })

  it('r8d0687Line 含文字', () => {
    const key = Object.keys(R8D0687)[0]
    expect(r8d0687Line(key)).toContain(r8d0687Of(key)!.text)
  })
})
