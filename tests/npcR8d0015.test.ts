import { describe, it, expect } from 'vitest'
import { R8D0015, r8d0015Of, r8d0015Line, r8d0015Level, isR8D0015, r8d0015Ids } from '../shared/social/npcR8d0015'

describe('NPC 刚强度', () => {
  it('每人都有刚强度记录', () => {
    for (const key of Object.keys(R8D0015)) {
      const v = r8d0015Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0015Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0015)[0]
    const v = r8d0015Of(key)!
    v.text = '污染'
    expect(r8d0015Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0015Of(bad)).toBeNull()
      expect(r8d0015Line(bad)).toBe('')
      expect(r8d0015Level(bad)).toBe(0)
      expect(isR8D0015(bad)).toBe(false)
    }
  })

  it('r8d0015Ids 与表键一致', () => {
    expect(r8d0015Ids()).toEqual(Object.keys(R8D0015))
  })

  it('r8d0015Level / isR8D0015 一致', () => {
    for (const key of Object.keys(R8D0015)) expect(r8d0015Level(key)).toBe(r8d0015Of(key)!.level)
    const hit = Object.keys(R8D0015).find((k) => r8d0015Level(k) >= 5)!
    expect(isR8D0015(hit)).toBe(true)
    expect(isR8D0015('nope')).toBe(false)
  })

  it('r8d0015Line 含文字', () => {
    const key = Object.keys(R8D0015)[0]
    expect(r8d0015Line(key)).toContain(r8d0015Of(key)!.text)
  })
})
