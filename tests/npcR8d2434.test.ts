import { describe, it, expect } from 'vitest'
import { R8D2434, r8d2434Of, r8d2434Line, r8d2434Level, isR8D2434, r8d2434Ids } from '../shared/social/npcR8d2434'

describe('NPC 乐观魄', () => {
  it('每人都有乐观魄记录', () => {
    for (const key of Object.keys(R8D2434)) {
      const v = r8d2434Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2434Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2434)[0]
    const v = r8d2434Of(key)!
    v.text = '污染'
    expect(r8d2434Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2434Of(bad)).toBeNull()
      expect(r8d2434Line(bad)).toBe('')
      expect(r8d2434Level(bad)).toBe(0)
      expect(isR8D2434(bad)).toBe(false)
    }
  })

  it('r8d2434Ids 与表键一致', () => {
    expect(r8d2434Ids()).toEqual(Object.keys(R8D2434))
  })

  it('r8d2434Level / isR8D2434 一致', () => {
    for (const key of Object.keys(R8D2434)) expect(r8d2434Level(key)).toBe(r8d2434Of(key)!.level)
    const hit = Object.keys(R8D2434).find((k) => r8d2434Level(k) >= 4)!
    expect(isR8D2434(hit)).toBe(true)
    expect(isR8D2434('nope')).toBe(false)
  })

  it('r8d2434Line 含文字', () => {
    const key = Object.keys(R8D2434)[0]
    expect(r8d2434Line(key)).toContain(r8d2434Of(key)!.text)
  })
})
