import { describe, it, expect } from 'vitest'
import { R8D2190, r8d2190Of, r8d2190Line, r8d2190Level, isR8D2190, r8d2190Ids } from '../shared/social/npcR8d2190'

describe('NPC 守时姿', () => {
  it('每人都有守时姿记录', () => {
    for (const key of Object.keys(R8D2190)) {
      const v = r8d2190Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2190Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2190)[0]
    const v = r8d2190Of(key)!
    v.text = '污染'
    expect(r8d2190Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2190Of(bad)).toBeNull()
      expect(r8d2190Line(bad)).toBe('')
      expect(r8d2190Level(bad)).toBe(0)
      expect(isR8D2190(bad)).toBe(false)
    }
  })

  it('r8d2190Ids 与表键一致', () => {
    expect(r8d2190Ids()).toEqual(Object.keys(R8D2190))
  })

  it('r8d2190Level / isR8D2190 一致', () => {
    for (const key of Object.keys(R8D2190)) expect(r8d2190Level(key)).toBe(r8d2190Of(key)!.level)
    const hit = Object.keys(R8D2190).find((k) => r8d2190Level(k) >= 5)!
    expect(isR8D2190(hit)).toBe(true)
    expect(isR8D2190('nope')).toBe(false)
  })

  it('r8d2190Line 含文字', () => {
    const key = Object.keys(R8D2190)[0]
    expect(r8d2190Line(key)).toContain(r8d2190Of(key)!.text)
  })
})
