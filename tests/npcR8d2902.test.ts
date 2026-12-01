import { describe, it, expect } from 'vitest'
import { R8D2902, r8d2902Of, r8d2902Line, r8d2902Level, isR8D2902, r8d2902Ids } from '../shared/social/npcR8d2902'

describe('NPC 睿智穆', () => {
  it('每人都有睿智穆记录', () => {
    for (const key of Object.keys(R8D2902)) {
      const v = r8d2902Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2902Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2902)[0]
    const v = r8d2902Of(key)!
    v.text = '污染'
    expect(r8d2902Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2902Of(bad)).toBeNull()
      expect(r8d2902Line(bad)).toBe('')
      expect(r8d2902Level(bad)).toBe(0)
      expect(isR8D2902(bad)).toBe(false)
    }
  })

  it('r8d2902Ids 与表键一致', () => {
    expect(r8d2902Ids()).toEqual(Object.keys(R8D2902))
  })

  it('r8d2902Level / isR8D2902 一致', () => {
    for (const key of Object.keys(R8D2902)) expect(r8d2902Level(key)).toBe(r8d2902Of(key)!.level)
    const hit = Object.keys(R8D2902).find((k) => r8d2902Level(k) >= 2)!
    expect(isR8D2902(hit)).toBe(true)
    expect(isR8D2902('nope')).toBe(false)
  })

  it('r8d2902Line 含文字', () => {
    const key = Object.keys(R8D2902)[0]
    expect(r8d2902Line(key)).toContain(r8d2902Of(key)!.text)
  })
})
