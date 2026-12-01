import { describe, it, expect } from 'vitest'
import { R8D2759, r8d2759Of, r8d2759Line, r8d2759Level, isR8D2759, r8d2759Ids } from '../shared/social/npcR8d2759'

describe('NPC 纯真朗', () => {
  it('每人都有纯真朗记录', () => {
    for (const key of Object.keys(R8D2759)) {
      const v = r8d2759Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2759Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2759)[0]
    const v = r8d2759Of(key)!
    v.text = '污染'
    expect(r8d2759Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2759Of(bad)).toBeNull()
      expect(r8d2759Line(bad)).toBe('')
      expect(r8d2759Level(bad)).toBe(0)
      expect(isR8D2759(bad)).toBe(false)
    }
  })

  it('r8d2759Ids 与表键一致', () => {
    expect(r8d2759Ids()).toEqual(Object.keys(R8D2759))
  })

  it('r8d2759Level / isR8D2759 一致', () => {
    for (const key of Object.keys(R8D2759)) expect(r8d2759Level(key)).toBe(r8d2759Of(key)!.level)
    const hit = Object.keys(R8D2759).find((k) => r8d2759Level(k) >= 4)!
    expect(isR8D2759(hit)).toBe(true)
    expect(isR8D2759('nope')).toBe(false)
  })

  it('r8d2759Line 含文字', () => {
    const key = Object.keys(R8D2759)[0]
    expect(r8d2759Line(key)).toContain(r8d2759Of(key)!.text)
  })
})
