import { describe, it, expect } from 'vitest'
import { R8D2390, r8d2390Of, r8d2390Line, r8d2390Level, isR8D2390, r8d2390Ids } from '../shared/social/npcR8d2390'

describe('NPC 守时魂', () => {
  it('每人都有守时魂记录', () => {
    for (const key of Object.keys(R8D2390)) {
      const v = r8d2390Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2390Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2390)[0]
    const v = r8d2390Of(key)!
    v.text = '污染'
    expect(r8d2390Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2390Of(bad)).toBeNull()
      expect(r8d2390Line(bad)).toBe('')
      expect(r8d2390Level(bad)).toBe(0)
      expect(isR8D2390(bad)).toBe(false)
    }
  })

  it('r8d2390Ids 与表键一致', () => {
    expect(r8d2390Ids()).toEqual(Object.keys(R8D2390))
  })

  it('r8d2390Level / isR8D2390 一致', () => {
    for (const key of Object.keys(R8D2390)) expect(r8d2390Level(key)).toBe(r8d2390Of(key)!.level)
    const hit = Object.keys(R8D2390).find((k) => r8d2390Level(k) >= 5)!
    expect(isR8D2390(hit)).toBe(true)
    expect(isR8D2390('nope')).toBe(false)
  })

  it('r8d2390Line 含文字', () => {
    const key = Object.keys(R8D2390)[0]
    expect(r8d2390Line(key)).toContain(r8d2390Of(key)!.text)
  })
})
