import { describe, it, expect } from 'vitest'
import { R8D0753, r8d0753Of, r8d0753Line, r8d0753Level, isR8D0753, r8d0753Ids } from '../shared/social/npcR8d0753'

describe('NPC 刚直骨', () => {
  it('每人都有刚直骨记录', () => {
    for (const key of Object.keys(R8D0753)) {
      const v = r8d0753Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0753Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0753)[0]
    const v = r8d0753Of(key)!
    v.text = '污染'
    expect(r8d0753Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0753Of(bad)).toBeNull()
      expect(r8d0753Line(bad)).toBe('')
      expect(r8d0753Level(bad)).toBe(0)
      expect(isR8D0753(bad)).toBe(false)
    }
  })

  it('r8d0753Ids 与表键一致', () => {
    expect(r8d0753Ids()).toEqual(Object.keys(R8D0753))
  })

  it('r8d0753Level / isR8D0753 一致', () => {
    for (const key of Object.keys(R8D0753)) expect(r8d0753Level(key)).toBe(r8d0753Of(key)!.level)
    const hit = Object.keys(R8D0753).find((k) => r8d0753Level(k) >= 3)!
    expect(isR8D0753(hit)).toBe(true)
    expect(isR8D0753('nope')).toBe(false)
  })

  it('r8d0753Line 含文字', () => {
    const key = Object.keys(R8D0753)[0]
    expect(r8d0753Line(key)).toContain(r8d0753Of(key)!.text)
  })
})
