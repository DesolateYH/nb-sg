import { describe, it, expect } from 'vitest'
import { R8D1996, r8d1996Of, r8d1996Line, r8d1996Level, isR8D1996, r8d1996Ids } from '../shared/social/npcR8d1996'

describe('NPC 专心怀', () => {
  it('每人都有专心怀记录', () => {
    for (const key of Object.keys(R8D1996)) {
      const v = r8d1996Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1996Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1996)[0]
    const v = r8d1996Of(key)!
    v.text = '污染'
    expect(r8d1996Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1996Of(bad)).toBeNull()
      expect(r8d1996Line(bad)).toBe('')
      expect(r8d1996Level(bad)).toBe(0)
      expect(isR8D1996(bad)).toBe(false)
    }
  })

  it('r8d1996Ids 与表键一致', () => {
    expect(r8d1996Ids()).toEqual(Object.keys(R8D1996))
  })

  it('r8d1996Level / isR8D1996 一致', () => {
    for (const key of Object.keys(R8D1996)) expect(r8d1996Level(key)).toBe(r8d1996Of(key)!.level)
    const hit = Object.keys(R8D1996).find((k) => r8d1996Level(k) >= 1)!
    expect(isR8D1996(hit)).toBe(true)
    expect(isR8D1996('nope')).toBe(false)
  })

  it('r8d1996Line 含文字', () => {
    const key = Object.keys(R8D1996)[0]
    expect(r8d1996Line(key)).toContain(r8d1996Of(key)!.text)
  })
})
