import { describe, it, expect } from 'vitest'
import { R8D2820, r8d2820Of, r8d2820Line, r8d2820Level, isR8D2820, r8d2820Ids } from '../shared/social/npcR8d2820'

describe('NPC 刻苦肃', () => {
  it('每人都有刻苦肃记录', () => {
    for (const key of Object.keys(R8D2820)) {
      const v = r8d2820Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2820Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2820)[0]
    const v = r8d2820Of(key)!
    v.text = '污染'
    expect(r8d2820Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2820Of(bad)).toBeNull()
      expect(r8d2820Line(bad)).toBe('')
      expect(r8d2820Level(bad)).toBe(0)
      expect(isR8D2820(bad)).toBe(false)
    }
  })

  it('r8d2820Ids 与表键一致', () => {
    expect(r8d2820Ids()).toEqual(Object.keys(R8D2820))
  })

  it('r8d2820Level / isR8D2820 一致', () => {
    for (const key of Object.keys(R8D2820)) expect(r8d2820Level(key)).toBe(r8d2820Of(key)!.level)
    const hit = Object.keys(R8D2820).find((k) => r8d2820Level(k) >= 5)!
    expect(isR8D2820(hit)).toBe(true)
    expect(isR8D2820('nope')).toBe(false)
  })

  it('r8d2820Line 含文字', () => {
    const key = Object.keys(R8D2820)[0]
    expect(r8d2820Line(key)).toContain(r8d2820Of(key)!.text)
  })
})
