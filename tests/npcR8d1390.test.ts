import { describe, it, expect } from 'vitest'
import { R8D1390, r8d1390Of, r8d1390Line, r8d1390Level, isR8D1390, r8d1390Ids } from '../shared/social/npcR8d1390'

describe('NPC 守时念', () => {
  it('每人都有守时念记录', () => {
    for (const key of Object.keys(R8D1390)) {
      const v = r8d1390Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1390Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1390)[0]
    const v = r8d1390Of(key)!
    v.text = '污染'
    expect(r8d1390Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1390Of(bad)).toBeNull()
      expect(r8d1390Line(bad)).toBe('')
      expect(r8d1390Level(bad)).toBe(0)
      expect(isR8D1390(bad)).toBe(false)
    }
  })

  it('r8d1390Ids 与表键一致', () => {
    expect(r8d1390Ids()).toEqual(Object.keys(R8D1390))
  })

  it('r8d1390Level / isR8D1390 一致', () => {
    for (const key of Object.keys(R8D1390)) expect(r8d1390Level(key)).toBe(r8d1390Of(key)!.level)
    const hit = Object.keys(R8D1390).find((k) => r8d1390Level(k) >= 5)!
    expect(isR8D1390(hit)).toBe(true)
    expect(isR8D1390('nope')).toBe(false)
  })

  it('r8d1390Line 含文字', () => {
    const key = Object.keys(R8D1390)[0]
    expect(r8d1390Line(key)).toContain(r8d1390Of(key)!.text)
  })
})
