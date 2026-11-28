import { describe, it, expect } from 'vitest'
import { R8D0477, r8d0477Of, r8d0477Line, r8d0477Level, isR8D0477, r8d0477Ids } from '../shared/social/npcR8d0477'

describe('NPC 坦率气', () => {
  it('每人都有坦率气记录', () => {
    for (const key of Object.keys(R8D0477)) {
      const v = r8d0477Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0477Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0477)[0]
    const v = r8d0477Of(key)!
    v.text = '污染'
    expect(r8d0477Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0477Of(bad)).toBeNull()
      expect(r8d0477Line(bad)).toBe('')
      expect(r8d0477Level(bad)).toBe(0)
      expect(isR8D0477(bad)).toBe(false)
    }
  })

  it('r8d0477Ids 与表键一致', () => {
    expect(r8d0477Ids()).toEqual(Object.keys(R8D0477))
  })

  it('r8d0477Level / isR8D0477 一致', () => {
    for (const key of Object.keys(R8D0477)) expect(r8d0477Level(key)).toBe(r8d0477Of(key)!.level)
    const hit = Object.keys(R8D0477).find((k) => r8d0477Level(k) >= 2)!
    expect(isR8D0477(hit)).toBe(true)
    expect(isR8D0477('nope')).toBe(false)
  })

  it('r8d0477Line 含文字', () => {
    const key = Object.keys(R8D0477)[0]
    expect(r8d0477Line(key)).toContain(r8d0477Of(key)!.text)
  })
})
