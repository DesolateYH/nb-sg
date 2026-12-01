import { describe, it, expect } from 'vitest'
import { R8D2785, r8d2785Of, r8d2785Line, r8d2785Level, isR8D2785, r8d2785Ids } from '../shared/social/npcR8d2785'

describe('NPC 节俭朗', () => {
  it('每人都有节俭朗记录', () => {
    for (const key of Object.keys(R8D2785)) {
      const v = r8d2785Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2785Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2785)[0]
    const v = r8d2785Of(key)!
    v.text = '污染'
    expect(r8d2785Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2785Of(bad)).toBeNull()
      expect(r8d2785Line(bad)).toBe('')
      expect(r8d2785Level(bad)).toBe(0)
      expect(isR8D2785(bad)).toBe(false)
    }
  })

  it('r8d2785Ids 与表键一致', () => {
    expect(r8d2785Ids()).toEqual(Object.keys(R8D2785))
  })

  it('r8d2785Level / isR8D2785 一致', () => {
    for (const key of Object.keys(R8D2785)) expect(r8d2785Level(key)).toBe(r8d2785Of(key)!.level)
    const hit = Object.keys(R8D2785).find((k) => r8d2785Level(k) >= 5)!
    expect(isR8D2785(hit)).toBe(true)
    expect(isR8D2785('nope')).toBe(false)
  })

  it('r8d2785Line 含文字', () => {
    const key = Object.keys(R8D2785)[0]
    expect(r8d2785Line(key)).toContain(r8d2785Of(key)!.text)
  })
})
