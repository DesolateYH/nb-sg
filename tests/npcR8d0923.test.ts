import { describe, it, expect } from 'vitest'
import { R8D0923, r8d0923Of, r8d0923Line, r8d0923Level, isR8D0923, r8d0923Ids } from '../shared/social/npcR8d0923'

describe('NPC 细致锋', () => {
  it('每人都有细致锋记录', () => {
    for (const key of Object.keys(R8D0923)) {
      const v = r8d0923Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0923Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0923)[0]
    const v = r8d0923Of(key)!
    v.text = '污染'
    expect(r8d0923Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0923Of(bad)).toBeNull()
      expect(r8d0923Line(bad)).toBe('')
      expect(r8d0923Level(bad)).toBe(0)
      expect(isR8D0923(bad)).toBe(false)
    }
  })

  it('r8d0923Ids 与表键一致', () => {
    expect(r8d0923Ids()).toEqual(Object.keys(R8D0923))
  })

  it('r8d0923Level / isR8D0923 一致', () => {
    for (const key of Object.keys(R8D0923)) expect(r8d0923Level(key)).toBe(r8d0923Of(key)!.level)
    const hit = Object.keys(R8D0923).find((k) => r8d0923Level(k) >= 3)!
    expect(isR8D0923(hit)).toBe(true)
    expect(isR8D0923('nope')).toBe(false)
  })

  it('r8d0923Line 含文字', () => {
    const key = Object.keys(R8D0923)[0]
    expect(r8d0923Line(key)).toContain(r8d0923Of(key)!.text)
  })
})
