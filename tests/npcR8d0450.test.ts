import { describe, it, expect } from 'vitest'
import { R8D0450, r8d0450Of, r8d0450Line, r8d0450Level, isR8D0450, r8d0450Ids } from '../shared/social/npcR8d0450'

describe('NPC 世故气', () => {
  it('每人都有世故气记录', () => {
    for (const key of Object.keys(R8D0450)) {
      const v = r8d0450Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0450Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0450)[0]
    const v = r8d0450Of(key)!
    v.text = '污染'
    expect(r8d0450Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0450Of(bad)).toBeNull()
      expect(r8d0450Line(bad)).toBe('')
      expect(r8d0450Level(bad)).toBe(0)
      expect(isR8D0450(bad)).toBe(false)
    }
  })

  it('r8d0450Ids 与表键一致', () => {
    expect(r8d0450Ids()).toEqual(Object.keys(R8D0450))
  })

  it('r8d0450Level / isR8D0450 一致', () => {
    for (const key of Object.keys(R8D0450)) expect(r8d0450Level(key)).toBe(r8d0450Of(key)!.level)
    const hit = Object.keys(R8D0450).find((k) => r8d0450Level(k) >= 5)!
    expect(isR8D0450(hit)).toBe(true)
    expect(isR8D0450('nope')).toBe(false)
  })

  it('r8d0450Line 含文字', () => {
    const key = Object.keys(R8D0450)[0]
    expect(r8d0450Line(key)).toContain(r8d0450Of(key)!.text)
  })
})
