import { describe, it, expect } from 'vitest'
import { R8D1190, r8d1190Of, r8d1190Line, r8d1190Level, isR8D1190, r8d1190Ids } from '../shared/social/npcR8d1190'

describe('NPC 守时情', () => {
  it('每人都有守时情记录', () => {
    for (const key of Object.keys(R8D1190)) {
      const v = r8d1190Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1190Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1190)[0]
    const v = r8d1190Of(key)!
    v.text = '污染'
    expect(r8d1190Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1190Of(bad)).toBeNull()
      expect(r8d1190Line(bad)).toBe('')
      expect(r8d1190Level(bad)).toBe(0)
      expect(isR8D1190(bad)).toBe(false)
    }
  })

  it('r8d1190Ids 与表键一致', () => {
    expect(r8d1190Ids()).toEqual(Object.keys(R8D1190))
  })

  it('r8d1190Level / isR8D1190 一致', () => {
    for (const key of Object.keys(R8D1190)) expect(r8d1190Level(key)).toBe(r8d1190Of(key)!.level)
    const hit = Object.keys(R8D1190).find((k) => r8d1190Level(k) >= 5)!
    expect(isR8D1190(hit)).toBe(true)
    expect(isR8D1190('nope')).toBe(false)
  })

  it('r8d1190Line 含文字', () => {
    const key = Object.keys(R8D1190)[0]
    expect(r8d1190Line(key)).toContain(r8d1190Of(key)!.text)
  })
})
