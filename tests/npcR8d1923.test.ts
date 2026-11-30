import { describe, it, expect } from 'vitest'
import { R8D1923, r8d1923Of, r8d1923Line, r8d1923Level, isR8D1923, r8d1923Ids } from '../shared/social/npcR8d1923'

describe('NPC 细致怀', () => {
  it('每人都有细致怀记录', () => {
    for (const key of Object.keys(R8D1923)) {
      const v = r8d1923Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1923Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1923)[0]
    const v = r8d1923Of(key)!
    v.text = '污染'
    expect(r8d1923Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1923Of(bad)).toBeNull()
      expect(r8d1923Line(bad)).toBe('')
      expect(r8d1923Level(bad)).toBe(0)
      expect(isR8D1923(bad)).toBe(false)
    }
  })

  it('r8d1923Ids 与表键一致', () => {
    expect(r8d1923Ids()).toEqual(Object.keys(R8D1923))
  })

  it('r8d1923Level / isR8D1923 一致', () => {
    for (const key of Object.keys(R8D1923)) expect(r8d1923Level(key)).toBe(r8d1923Of(key)!.level)
    const hit = Object.keys(R8D1923).find((k) => r8d1923Level(k) >= 3)!
    expect(isR8D1923(hit)).toBe(true)
    expect(isR8D1923('nope')).toBe(false)
  })

  it('r8d1923Line 含文字', () => {
    const key = Object.keys(R8D1923)[0]
    expect(r8d1923Line(key)).toContain(r8d1923Of(key)!.text)
  })
})
