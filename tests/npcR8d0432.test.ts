import { describe, it, expect } from 'vitest'
import { R8D0432, r8d0432Of, r8d0432Line, r8d0432Level, isR8D0432, r8d0432Ids } from '../shared/social/npcR8d0432'

describe('NPC 热情气', () => {
  it('每人都有热情气记录', () => {
    for (const key of Object.keys(R8D0432)) {
      const v = r8d0432Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0432Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0432)[0]
    const v = r8d0432Of(key)!
    v.text = '污染'
    expect(r8d0432Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0432Of(bad)).toBeNull()
      expect(r8d0432Line(bad)).toBe('')
      expect(r8d0432Level(bad)).toBe(0)
      expect(isR8D0432(bad)).toBe(false)
    }
  })

  it('r8d0432Ids 与表键一致', () => {
    expect(r8d0432Ids()).toEqual(Object.keys(R8D0432))
  })

  it('r8d0432Level / isR8D0432 一致', () => {
    for (const key of Object.keys(R8D0432)) expect(r8d0432Level(key)).toBe(r8d0432Of(key)!.level)
    const hit = Object.keys(R8D0432).find((k) => r8d0432Level(k) >= 2)!
    expect(isR8D0432(hit)).toBe(true)
    expect(isR8D0432('nope')).toBe(false)
  })

  it('r8d0432Line 含文字', () => {
    const key = Object.keys(R8D0432)[0]
    expect(r8d0432Line(key)).toContain(r8d0432Of(key)!.text)
  })
})
