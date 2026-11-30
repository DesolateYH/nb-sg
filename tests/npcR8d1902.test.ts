import { describe, it, expect } from 'vitest'
import { R8D1902, r8d1902Of, r8d1902Line, r8d1902Level, isR8D1902, r8d1902Ids } from '../shared/social/npcR8d1902'

describe('NPC 睿智怀', () => {
  it('每人都有睿智怀记录', () => {
    for (const key of Object.keys(R8D1902)) {
      const v = r8d1902Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1902Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1902)[0]
    const v = r8d1902Of(key)!
    v.text = '污染'
    expect(r8d1902Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1902Of(bad)).toBeNull()
      expect(r8d1902Line(bad)).toBe('')
      expect(r8d1902Level(bad)).toBe(0)
      expect(isR8D1902(bad)).toBe(false)
    }
  })

  it('r8d1902Ids 与表键一致', () => {
    expect(r8d1902Ids()).toEqual(Object.keys(R8D1902))
  })

  it('r8d1902Level / isR8D1902 一致', () => {
    for (const key of Object.keys(R8D1902)) expect(r8d1902Level(key)).toBe(r8d1902Of(key)!.level)
    const hit = Object.keys(R8D1902).find((k) => r8d1902Level(k) >= 2)!
    expect(isR8D1902(hit)).toBe(true)
    expect(isR8D1902('nope')).toBe(false)
  })

  it('r8d1902Line 含文字', () => {
    const key = Object.keys(R8D1902)[0]
    expect(r8d1902Line(key)).toContain(r8d1902Of(key)!.text)
  })
})
