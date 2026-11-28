import { describe, it, expect } from 'vitest'
import { R8D0292, r8d0292Of, r8d0292Line, r8d0292Level, isR8D0292, r8d0292Ids } from '../shared/social/npcR8d0292'

describe('NPC 担当性', () => {
  it('每人都有担当性记录', () => {
    for (const key of Object.keys(R8D0292)) {
      const v = r8d0292Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0292Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0292)[0]
    const v = r8d0292Of(key)!
    v.text = '污染'
    expect(r8d0292Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0292Of(bad)).toBeNull()
      expect(r8d0292Line(bad)).toBe('')
      expect(r8d0292Level(bad)).toBe(0)
      expect(isR8D0292(bad)).toBe(false)
    }
  })

  it('r8d0292Ids 与表键一致', () => {
    expect(r8d0292Ids()).toEqual(Object.keys(R8D0292))
  })

  it('r8d0292Level / isR8D0292 一致', () => {
    for (const key of Object.keys(R8D0292)) expect(r8d0292Level(key)).toBe(r8d0292Of(key)!.level)
    const hit = Object.keys(R8D0292).find((k) => r8d0292Level(k) >= 2)!
    expect(isR8D0292(hit)).toBe(true)
    expect(isR8D0292('nope')).toBe(false)
  })

  it('r8d0292Line 含文字', () => {
    const key = Object.keys(R8D0292)[0]
    expect(r8d0292Line(key)).toContain(r8d0292Of(key)!.text)
  })
})
