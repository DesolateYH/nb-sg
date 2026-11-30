import { describe, it, expect } from 'vitest'
import { R8D1687, r8d1687Of, r8d1687Line, r8d1687Level, isR8D1687, r8d1687Ids } from '../shared/social/npcR8d1687'

describe('NPC 廉洁识', () => {
  it('每人都有廉洁识记录', () => {
    for (const key of Object.keys(R8D1687)) {
      const v = r8d1687Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1687Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1687)[0]
    const v = r8d1687Of(key)!
    v.text = '污染'
    expect(r8d1687Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1687Of(bad)).toBeNull()
      expect(r8d1687Line(bad)).toBe('')
      expect(r8d1687Level(bad)).toBe(0)
      expect(isR8D1687(bad)).toBe(false)
    }
  })

  it('r8d1687Ids 与表键一致', () => {
    expect(r8d1687Ids()).toEqual(Object.keys(R8D1687))
  })

  it('r8d1687Level / isR8D1687 一致', () => {
    for (const key of Object.keys(R8D1687)) expect(r8d1687Level(key)).toBe(r8d1687Of(key)!.level)
    const hit = Object.keys(R8D1687).find((k) => r8d1687Level(k) >= 2)!
    expect(isR8D1687(hit)).toBe(true)
    expect(isR8D1687('nope')).toBe(false)
  })

  it('r8d1687Line 含文字', () => {
    const key = Object.keys(R8D1687)[0]
    expect(r8d1687Line(key)).toContain(r8d1687Of(key)!.text)
  })
})
