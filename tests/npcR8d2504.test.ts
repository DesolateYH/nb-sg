import { describe, it, expect } from 'vitest'
import { R8D2504, r8d2504Of, r8d2504Line, r8d2504Level, isR8D2504, r8d2504Ids } from '../shared/social/npcR8d2504'

describe('NPC 伶俐锐', () => {
  it('每人都有伶俐锐记录', () => {
    for (const key of Object.keys(R8D2504)) {
      const v = r8d2504Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2504Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2504)[0]
    const v = r8d2504Of(key)!
    v.text = '污染'
    expect(r8d2504Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2504Of(bad)).toBeNull()
      expect(r8d2504Line(bad)).toBe('')
      expect(r8d2504Level(bad)).toBe(0)
      expect(isR8D2504(bad)).toBe(false)
    }
  })

  it('r8d2504Ids 与表键一致', () => {
    expect(r8d2504Ids()).toEqual(Object.keys(R8D2504))
  })

  it('r8d2504Level / isR8D2504 一致', () => {
    for (const key of Object.keys(R8D2504)) expect(r8d2504Level(key)).toBe(r8d2504Of(key)!.level)
    const hit = Object.keys(R8D2504).find((k) => r8d2504Level(k) >= 4)!
    expect(isR8D2504(hit)).toBe(true)
    expect(isR8D2504('nope')).toBe(false)
  })

  it('r8d2504Line 含文字', () => {
    const key = Object.keys(R8D2504)[0]
    expect(r8d2504Line(key)).toContain(r8d2504Of(key)!.text)
  })
})
