import { describe, it, expect } from 'vitest'
import { R8D0996, r8d0996Of, r8d0996Line, r8d0996Level, isR8D0996, r8d0996Ids } from '../shared/social/npcR8d0996'

describe('NPC 专心锋', () => {
  it('每人都有专心锋记录', () => {
    for (const key of Object.keys(R8D0996)) {
      const v = r8d0996Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0996Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0996)[0]
    const v = r8d0996Of(key)!
    v.text = '污染'
    expect(r8d0996Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0996Of(bad)).toBeNull()
      expect(r8d0996Line(bad)).toBe('')
      expect(r8d0996Level(bad)).toBe(0)
      expect(isR8D0996(bad)).toBe(false)
    }
  })

  it('r8d0996Ids 与表键一致', () => {
    expect(r8d0996Ids()).toEqual(Object.keys(R8D0996))
  })

  it('r8d0996Level / isR8D0996 一致', () => {
    for (const key of Object.keys(R8D0996)) expect(r8d0996Level(key)).toBe(r8d0996Of(key)!.level)
    const hit = Object.keys(R8D0996).find((k) => r8d0996Level(k) >= 1)!
    expect(isR8D0996(hit)).toBe(true)
    expect(isR8D0996('nope')).toBe(false)
  })

  it('r8d0996Line 含文字', () => {
    const key = Object.keys(R8D0996)[0]
    expect(r8d0996Line(key)).toContain(r8d0996Of(key)!.text)
  })
})
