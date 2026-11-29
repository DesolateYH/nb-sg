import { describe, it, expect } from 'vitest'
import { R8D0929, r8d0929Of, r8d0929Line, r8d0929Level, isR8D0929, r8d0929Ids } from '../shared/social/npcR8d0929'

describe('NPC 忠厚锋', () => {
  it('每人都有忠厚锋记录', () => {
    for (const key of Object.keys(R8D0929)) {
      const v = r8d0929Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0929Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0929)[0]
    const v = r8d0929Of(key)!
    v.text = '污染'
    expect(r8d0929Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0929Of(bad)).toBeNull()
      expect(r8d0929Line(bad)).toBe('')
      expect(r8d0929Level(bad)).toBe(0)
      expect(isR8D0929(bad)).toBe(false)
    }
  })

  it('r8d0929Ids 与表键一致', () => {
    expect(r8d0929Ids()).toEqual(Object.keys(R8D0929))
  })

  it('r8d0929Level / isR8D0929 一致', () => {
    for (const key of Object.keys(R8D0929)) expect(r8d0929Level(key)).toBe(r8d0929Of(key)!.level)
    const hit = Object.keys(R8D0929).find((k) => r8d0929Level(k) >= 4)!
    expect(isR8D0929(hit)).toBe(true)
    expect(isR8D0929('nope')).toBe(false)
  })

  it('r8d0929Line 含文字', () => {
    const key = Object.keys(R8D0929)[0]
    expect(r8d0929Line(key)).toContain(r8d0929Of(key)!.text)
  })
})
