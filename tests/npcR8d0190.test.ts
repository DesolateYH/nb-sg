import { describe, it, expect } from 'vitest'
import { R8D0190, r8d0190Of, r8d0190Line, r8d0190Level, isR8D0190, r8d0190Ids } from '../shared/social/npcR8d0190'

describe('NPC 守时感', () => {
  it('每人都有守时感记录', () => {
    for (const key of Object.keys(R8D0190)) {
      const v = r8d0190Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0190Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0190)[0]
    const v = r8d0190Of(key)!
    v.text = '污染'
    expect(r8d0190Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0190Of(bad)).toBeNull()
      expect(r8d0190Line(bad)).toBe('')
      expect(r8d0190Level(bad)).toBe(0)
      expect(isR8D0190(bad)).toBe(false)
    }
  })

  it('r8d0190Ids 与表键一致', () => {
    expect(r8d0190Ids()).toEqual(Object.keys(R8D0190))
  })

  it('r8d0190Level / isR8D0190 一致', () => {
    for (const key of Object.keys(R8D0190)) expect(r8d0190Level(key)).toBe(r8d0190Of(key)!.level)
    const hit = Object.keys(R8D0190).find((k) => r8d0190Level(k) >= 5)!
    expect(isR8D0190(hit)).toBe(true)
    expect(isR8D0190('nope')).toBe(false)
  })

  it('r8d0190Line 含文字', () => {
    const key = Object.keys(R8D0190)[0]
    expect(r8d0190Line(key)).toContain(r8d0190Of(key)!.text)
  })
})
