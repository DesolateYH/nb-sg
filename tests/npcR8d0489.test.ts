import { describe, it, expect } from 'vitest'
import { R8D0489, r8d0489Of, r8d0489Line, r8d0489Level, isR8D0489, r8d0489Ids } from '../shared/social/npcR8d0489'

describe('NPC 守信气', () => {
  it('每人都有守信气记录', () => {
    for (const key of Object.keys(R8D0489)) {
      const v = r8d0489Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0489Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0489)[0]
    const v = r8d0489Of(key)!
    v.text = '污染'
    expect(r8d0489Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0489Of(bad)).toBeNull()
      expect(r8d0489Line(bad)).toBe('')
      expect(r8d0489Level(bad)).toBe(0)
      expect(isR8D0489(bad)).toBe(false)
    }
  })

  it('r8d0489Ids 与表键一致', () => {
    expect(r8d0489Ids()).toEqual(Object.keys(R8D0489))
  })

  it('r8d0489Level / isR8D0489 一致', () => {
    for (const key of Object.keys(R8D0489)) expect(r8d0489Level(key)).toBe(r8d0489Of(key)!.level)
    const hit = Object.keys(R8D0489).find((k) => r8d0489Level(k) >= 4)!
    expect(isR8D0489(hit)).toBe(true)
    expect(isR8D0489('nope')).toBe(false)
  })

  it('r8d0489Line 含文字', () => {
    const key = Object.keys(R8D0489)[0]
    expect(r8d0489Line(key)).toContain(r8d0489Of(key)!.text)
  })
})
