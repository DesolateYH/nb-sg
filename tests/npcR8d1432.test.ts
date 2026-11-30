import { describe, it, expect } from 'vitest'
import { R8D1432, r8d1432Of, r8d1432Line, r8d1432Level, isR8D1432, r8d1432Ids } from '../shared/social/npcR8d1432'

describe('NPC 热情思', () => {
  it('每人都有热情思记录', () => {
    for (const key of Object.keys(R8D1432)) {
      const v = r8d1432Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1432Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1432)[0]
    const v = r8d1432Of(key)!
    v.text = '污染'
    expect(r8d1432Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1432Of(bad)).toBeNull()
      expect(r8d1432Line(bad)).toBe('')
      expect(r8d1432Level(bad)).toBe(0)
      expect(isR8D1432(bad)).toBe(false)
    }
  })

  it('r8d1432Ids 与表键一致', () => {
    expect(r8d1432Ids()).toEqual(Object.keys(R8D1432))
  })

  it('r8d1432Level / isR8D1432 一致', () => {
    for (const key of Object.keys(R8D1432)) expect(r8d1432Level(key)).toBe(r8d1432Of(key)!.level)
    const hit = Object.keys(R8D1432).find((k) => r8d1432Level(k) >= 2)!
    expect(isR8D1432(hit)).toBe(true)
    expect(isR8D1432('nope')).toBe(false)
  })

  it('r8d1432Line 含文字', () => {
    const key = Object.keys(R8D1432)[0]
    expect(r8d1432Line(key)).toContain(r8d1432Of(key)!.text)
  })
})
