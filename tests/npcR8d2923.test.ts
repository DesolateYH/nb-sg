import { describe, it, expect } from 'vitest'
import { R8D2923, r8d2923Of, r8d2923Line, r8d2923Level, isR8D2923, r8d2923Ids } from '../shared/social/npcR8d2923'

describe('NPC 细致穆', () => {
  it('每人都有细致穆记录', () => {
    for (const key of Object.keys(R8D2923)) {
      const v = r8d2923Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2923Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2923)[0]
    const v = r8d2923Of(key)!
    v.text = '污染'
    expect(r8d2923Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2923Of(bad)).toBeNull()
      expect(r8d2923Line(bad)).toBe('')
      expect(r8d2923Level(bad)).toBe(0)
      expect(isR8D2923(bad)).toBe(false)
    }
  })

  it('r8d2923Ids 与表键一致', () => {
    expect(r8d2923Ids()).toEqual(Object.keys(R8D2923))
  })

  it('r8d2923Level / isR8D2923 一致', () => {
    for (const key of Object.keys(R8D2923)) expect(r8d2923Level(key)).toBe(r8d2923Of(key)!.level)
    const hit = Object.keys(R8D2923).find((k) => r8d2923Level(k) >= 3)!
    expect(isR8D2923(hit)).toBe(true)
    expect(isR8D2923('nope')).toBe(false)
  })

  it('r8d2923Line 含文字', () => {
    const key = Object.keys(R8D2923)[0]
    expect(r8d2923Line(key)).toContain(r8d2923Of(key)!.text)
  })
})
