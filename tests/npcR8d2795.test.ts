import { describe, it, expect } from 'vitest'
import { R8D2795, r8d2795Of, r8d2795Line, r8d2795Level, isR8D2795, r8d2795Ids } from '../shared/social/npcR8d2795'

describe('NPC 大方朗', () => {
  it('每人都有大方朗记录', () => {
    for (const key of Object.keys(R8D2795)) {
      const v = r8d2795Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2795Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2795)[0]
    const v = r8d2795Of(key)!
    v.text = '污染'
    expect(r8d2795Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2795Of(bad)).toBeNull()
      expect(r8d2795Line(bad)).toBe('')
      expect(r8d2795Level(bad)).toBe(0)
      expect(isR8D2795(bad)).toBe(false)
    }
  })

  it('r8d2795Ids 与表键一致', () => {
    expect(r8d2795Ids()).toEqual(Object.keys(R8D2795))
  })

  it('r8d2795Level / isR8D2795 一致', () => {
    for (const key of Object.keys(R8D2795)) expect(r8d2795Level(key)).toBe(r8d2795Of(key)!.level)
    const hit = Object.keys(R8D2795).find((k) => r8d2795Level(k) >= 5)!
    expect(isR8D2795(hit)).toBe(true)
    expect(isR8D2795('nope')).toBe(false)
  })

  it('r8d2795Line 含文字', () => {
    const key = Object.keys(R8D2795)[0]
    expect(r8d2795Line(key)).toContain(r8d2795Of(key)!.text)
  })
})
