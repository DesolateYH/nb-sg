import { describe, it, expect } from 'vitest'
import { R8D0790, r8d0790Of, r8d0790Line, r8d0790Level, isR8D0790, r8d0790Ids } from '../shared/social/npcR8d0790'

describe('NPC 守时骨', () => {
  it('每人都有守时骨记录', () => {
    for (const key of Object.keys(R8D0790)) {
      const v = r8d0790Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0790Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0790)[0]
    const v = r8d0790Of(key)!
    v.text = '污染'
    expect(r8d0790Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0790Of(bad)).toBeNull()
      expect(r8d0790Line(bad)).toBe('')
      expect(r8d0790Level(bad)).toBe(0)
      expect(isR8D0790(bad)).toBe(false)
    }
  })

  it('r8d0790Ids 与表键一致', () => {
    expect(r8d0790Ids()).toEqual(Object.keys(R8D0790))
  })

  it('r8d0790Level / isR8D0790 一致', () => {
    for (const key of Object.keys(R8D0790)) expect(r8d0790Level(key)).toBe(r8d0790Of(key)!.level)
    const hit = Object.keys(R8D0790).find((k) => r8d0790Level(k) >= 5)!
    expect(isR8D0790(hit)).toBe(true)
    expect(isR8D0790('nope')).toBe(false)
  })

  it('r8d0790Line 含文字', () => {
    const key = Object.keys(R8D0790)[0]
    expect(r8d0790Line(key)).toContain(r8d0790Of(key)!.text)
  })
})
