import { describe, it, expect } from 'vitest'
import { R8D0973, r8d0973Of, r8d0973Line, r8d0973Level, isR8D0973, r8d0973Ids } from '../shared/social/npcR8d0973'

describe('NPC 豪迈锋', () => {
  it('每人都有豪迈锋记录', () => {
    for (const key of Object.keys(R8D0973)) {
      const v = r8d0973Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0973Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0973)[0]
    const v = r8d0973Of(key)!
    v.text = '污染'
    expect(r8d0973Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0973Of(bad)).toBeNull()
      expect(r8d0973Line(bad)).toBe('')
      expect(r8d0973Level(bad)).toBe(0)
      expect(isR8D0973(bad)).toBe(false)
    }
  })

  it('r8d0973Ids 与表键一致', () => {
    expect(r8d0973Ids()).toEqual(Object.keys(R8D0973))
  })

  it('r8d0973Level / isR8D0973 一致', () => {
    for (const key of Object.keys(R8D0973)) expect(r8d0973Level(key)).toBe(r8d0973Of(key)!.level)
    const hit = Object.keys(R8D0973).find((k) => r8d0973Level(k) >= 3)!
    expect(isR8D0973(hit)).toBe(true)
    expect(isR8D0973('nope')).toBe(false)
  })

  it('r8d0973Line 含文字', () => {
    const key = Object.keys(R8D0973)[0]
    expect(r8d0973Line(key)).toContain(r8d0973Of(key)!.text)
  })
})
