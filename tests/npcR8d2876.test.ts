import { describe, it, expect } from 'vitest'
import { R8D2876, r8d2876Of, r8d2876Line, r8d2876Level, isR8D2876, r8d2876Ids } from '../shared/social/npcR8d2876'

describe('NPC 直率肃', () => {
  it('每人都有直率肃记录', () => {
    for (const key of Object.keys(R8D2876)) {
      const v = r8d2876Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2876Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2876)[0]
    const v = r8d2876Of(key)!
    v.text = '污染'
    expect(r8d2876Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2876Of(bad)).toBeNull()
      expect(r8d2876Line(bad)).toBe('')
      expect(r8d2876Level(bad)).toBe(0)
      expect(isR8D2876(bad)).toBe(false)
    }
  })

  it('r8d2876Ids 与表键一致', () => {
    expect(r8d2876Ids()).toEqual(Object.keys(R8D2876))
  })

  it('r8d2876Level / isR8D2876 一致', () => {
    for (const key of Object.keys(R8D2876)) expect(r8d2876Level(key)).toBe(r8d2876Of(key)!.level)
    const hit = Object.keys(R8D2876).find((k) => r8d2876Level(k) >= 1)!
    expect(isR8D2876(hit)).toBe(true)
    expect(isR8D2876('nope')).toBe(false)
  })

  it('r8d2876Line 含文字', () => {
    const key = Object.keys(R8D2876)[0]
    expect(r8d2876Line(key)).toContain(r8d2876Of(key)!.text)
  })
})
