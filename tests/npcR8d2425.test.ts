import { describe, it, expect } from 'vitest'
import { R8D2425, r8d2425Of, r8d2425Line, r8d2425Level, isR8D2425, r8d2425Ids } from '../shared/social/npcR8d2425'

describe('NPC 耐心魄', () => {
  it('每人都有耐心魄记录', () => {
    for (const key of Object.keys(R8D2425)) {
      const v = r8d2425Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2425Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2425)[0]
    const v = r8d2425Of(key)!
    v.text = '污染'
    expect(r8d2425Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2425Of(bad)).toBeNull()
      expect(r8d2425Line(bad)).toBe('')
      expect(r8d2425Level(bad)).toBe(0)
      expect(isR8D2425(bad)).toBe(false)
    }
  })

  it('r8d2425Ids 与表键一致', () => {
    expect(r8d2425Ids()).toEqual(Object.keys(R8D2425))
  })

  it('r8d2425Level / isR8D2425 一致', () => {
    for (const key of Object.keys(R8D2425)) expect(r8d2425Level(key)).toBe(r8d2425Of(key)!.level)
    const hit = Object.keys(R8D2425).find((k) => r8d2425Level(k) >= 5)!
    expect(isR8D2425(hit)).toBe(true)
    expect(isR8D2425('nope')).toBe(false)
  })

  it('r8d2425Line 含文字', () => {
    const key = Object.keys(R8D2425)[0]
    expect(r8d2425Line(key)).toContain(r8d2425Of(key)!.text)
  })
})
