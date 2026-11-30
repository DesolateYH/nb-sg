import { describe, it, expect } from 'vitest'
import { R8D1504, r8d1504Of, r8d1504Line, r8d1504Level, isR8D1504, r8d1504Ids } from '../shared/social/npcR8d1504'

describe('NPC 伶俐见', () => {
  it('每人都有伶俐见记录', () => {
    for (const key of Object.keys(R8D1504)) {
      const v = r8d1504Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1504Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1504)[0]
    const v = r8d1504Of(key)!
    v.text = '污染'
    expect(r8d1504Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1504Of(bad)).toBeNull()
      expect(r8d1504Line(bad)).toBe('')
      expect(r8d1504Level(bad)).toBe(0)
      expect(isR8D1504(bad)).toBe(false)
    }
  })

  it('r8d1504Ids 与表键一致', () => {
    expect(r8d1504Ids()).toEqual(Object.keys(R8D1504))
  })

  it('r8d1504Level / isR8D1504 一致', () => {
    for (const key of Object.keys(R8D1504)) expect(r8d1504Level(key)).toBe(r8d1504Of(key)!.level)
    const hit = Object.keys(R8D1504).find((k) => r8d1504Level(k) >= 4)!
    expect(isR8D1504(hit)).toBe(true)
    expect(isR8D1504('nope')).toBe(false)
  })

  it('r8d1504Line 含文字', () => {
    const key = Object.keys(R8D1504)[0]
    expect(r8d1504Line(key)).toContain(r8d1504Of(key)!.text)
  })
})
