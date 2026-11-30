import { describe, it, expect } from 'vitest'
import { R8D1425, r8d1425Of, r8d1425Line, r8d1425Level, isR8D1425, r8d1425Ids } from '../shared/social/npcR8d1425'

describe('NPC 耐心思', () => {
  it('每人都有耐心思记录', () => {
    for (const key of Object.keys(R8D1425)) {
      const v = r8d1425Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1425Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1425)[0]
    const v = r8d1425Of(key)!
    v.text = '污染'
    expect(r8d1425Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1425Of(bad)).toBeNull()
      expect(r8d1425Line(bad)).toBe('')
      expect(r8d1425Level(bad)).toBe(0)
      expect(isR8D1425(bad)).toBe(false)
    }
  })

  it('r8d1425Ids 与表键一致', () => {
    expect(r8d1425Ids()).toEqual(Object.keys(R8D1425))
  })

  it('r8d1425Level / isR8D1425 一致', () => {
    for (const key of Object.keys(R8D1425)) expect(r8d1425Level(key)).toBe(r8d1425Of(key)!.level)
    const hit = Object.keys(R8D1425).find((k) => r8d1425Level(k) >= 5)!
    expect(isR8D1425(hit)).toBe(true)
    expect(isR8D1425('nope')).toBe(false)
  })

  it('r8d1425Line 含文字', () => {
    const key = Object.keys(R8D1425)[0]
    expect(r8d1425Line(key)).toContain(r8d1425Of(key)!.text)
  })
})
