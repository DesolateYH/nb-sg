import { describe, it, expect } from 'vitest'
import { R8D1759, r8d1759Of, r8d1759Line, r8d1759Level, isR8D1759, r8d1759Ids } from '../shared/social/npcR8d1759'

describe('NPC 纯真品', () => {
  it('每人都有纯真品记录', () => {
    for (const key of Object.keys(R8D1759)) {
      const v = r8d1759Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1759Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1759)[0]
    const v = r8d1759Of(key)!
    v.text = '污染'
    expect(r8d1759Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1759Of(bad)).toBeNull()
      expect(r8d1759Line(bad)).toBe('')
      expect(r8d1759Level(bad)).toBe(0)
      expect(isR8D1759(bad)).toBe(false)
    }
  })

  it('r8d1759Ids 与表键一致', () => {
    expect(r8d1759Ids()).toEqual(Object.keys(R8D1759))
  })

  it('r8d1759Level / isR8D1759 一致', () => {
    for (const key of Object.keys(R8D1759)) expect(r8d1759Level(key)).toBe(r8d1759Of(key)!.level)
    const hit = Object.keys(R8D1759).find((k) => r8d1759Level(k) >= 4)!
    expect(isR8D1759(hit)).toBe(true)
    expect(isR8D1759('nope')).toBe(false)
  })

  it('r8d1759Line 含文字', () => {
    const key = Object.keys(R8D1759)[0]
    expect(r8d1759Line(key)).toContain(r8d1759Of(key)!.text)
  })
})
