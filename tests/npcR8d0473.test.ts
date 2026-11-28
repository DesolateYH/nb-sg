import { describe, it, expect } from 'vitest'
import { R8D0473, r8d0473Of, r8d0473Line, r8d0473Level, isR8D0473, r8d0473Ids } from '../shared/social/npcR8d0473'

describe('NPC 豪迈气', () => {
  it('每人都有豪迈气记录', () => {
    for (const key of Object.keys(R8D0473)) {
      const v = r8d0473Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0473Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0473)[0]
    const v = r8d0473Of(key)!
    v.text = '污染'
    expect(r8d0473Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0473Of(bad)).toBeNull()
      expect(r8d0473Line(bad)).toBe('')
      expect(r8d0473Level(bad)).toBe(0)
      expect(isR8D0473(bad)).toBe(false)
    }
  })

  it('r8d0473Ids 与表键一致', () => {
    expect(r8d0473Ids()).toEqual(Object.keys(R8D0473))
  })

  it('r8d0473Level / isR8D0473 一致', () => {
    for (const key of Object.keys(R8D0473)) expect(r8d0473Level(key)).toBe(r8d0473Of(key)!.level)
    const hit = Object.keys(R8D0473).find((k) => r8d0473Level(k) >= 3)!
    expect(isR8D0473(hit)).toBe(true)
    expect(isR8D0473('nope')).toBe(false)
  })

  it('r8d0473Line 含文字', () => {
    const key = Object.keys(R8D0473)[0]
    expect(r8d0473Line(key)).toContain(r8d0473Of(key)!.text)
  })
})
