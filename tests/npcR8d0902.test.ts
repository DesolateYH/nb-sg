import { describe, it, expect } from 'vitest'
import { R8D0902, r8d0902Of, r8d0902Line, r8d0902Level, isR8D0902, r8d0902Ids } from '../shared/social/npcR8d0902'

describe('NPC 睿智锋', () => {
  it('每人都有睿智锋记录', () => {
    for (const key of Object.keys(R8D0902)) {
      const v = r8d0902Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0902Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0902)[0]
    const v = r8d0902Of(key)!
    v.text = '污染'
    expect(r8d0902Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0902Of(bad)).toBeNull()
      expect(r8d0902Line(bad)).toBe('')
      expect(r8d0902Level(bad)).toBe(0)
      expect(isR8D0902(bad)).toBe(false)
    }
  })

  it('r8d0902Ids 与表键一致', () => {
    expect(r8d0902Ids()).toEqual(Object.keys(R8D0902))
  })

  it('r8d0902Level / isR8D0902 一致', () => {
    for (const key of Object.keys(R8D0902)) expect(r8d0902Level(key)).toBe(r8d0902Of(key)!.level)
    const hit = Object.keys(R8D0902).find((k) => r8d0902Level(k) >= 2)!
    expect(isR8D0902(hit)).toBe(true)
    expect(isR8D0902('nope')).toBe(false)
  })

  it('r8d0902Line 含文字', () => {
    const key = Object.keys(R8D0902)[0]
    expect(r8d0902Line(key)).toContain(r8d0902Of(key)!.text)
  })
})
