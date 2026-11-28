import { describe, it, expect } from 'vitest'
import { R8D0390, r8d0390Of, r8d0390Line, r8d0390Level, isR8D0390, r8d0390Ids } from '../shared/social/npcR8d0390'

describe('NPC 守时心', () => {
  it('每人都有守时心记录', () => {
    for (const key of Object.keys(R8D0390)) {
      const v = r8d0390Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0390Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0390)[0]
    const v = r8d0390Of(key)!
    v.text = '污染'
    expect(r8d0390Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0390Of(bad)).toBeNull()
      expect(r8d0390Line(bad)).toBe('')
      expect(r8d0390Level(bad)).toBe(0)
      expect(isR8D0390(bad)).toBe(false)
    }
  })

  it('r8d0390Ids 与表键一致', () => {
    expect(r8d0390Ids()).toEqual(Object.keys(R8D0390))
  })

  it('r8d0390Level / isR8D0390 一致', () => {
    for (const key of Object.keys(R8D0390)) expect(r8d0390Level(key)).toBe(r8d0390Of(key)!.level)
    const hit = Object.keys(R8D0390).find((k) => r8d0390Level(k) >= 5)!
    expect(isR8D0390(hit)).toBe(true)
    expect(isR8D0390('nope')).toBe(false)
  })

  it('r8d0390Line 含文字', () => {
    const key = Object.keys(R8D0390)[0]
    expect(r8d0390Line(key)).toContain(r8d0390Of(key)!.text)
  })
})
