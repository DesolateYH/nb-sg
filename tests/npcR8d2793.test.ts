import { describe, it, expect } from 'vitest'
import { R8D2793, r8d2793Of, r8d2793Line, r8d2793Level, isR8D2793, r8d2793Ids } from '../shared/social/npcR8d2793'

describe('NPC 无私朗', () => {
  it('每人都有无私朗记录', () => {
    for (const key of Object.keys(R8D2793)) {
      const v = r8d2793Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2793Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2793)[0]
    const v = r8d2793Of(key)!
    v.text = '污染'
    expect(r8d2793Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2793Of(bad)).toBeNull()
      expect(r8d2793Line(bad)).toBe('')
      expect(r8d2793Level(bad)).toBe(0)
      expect(isR8D2793(bad)).toBe(false)
    }
  })

  it('r8d2793Ids 与表键一致', () => {
    expect(r8d2793Ids()).toEqual(Object.keys(R8D2793))
  })

  it('r8d2793Level / isR8D2793 一致', () => {
    for (const key of Object.keys(R8D2793)) expect(r8d2793Level(key)).toBe(r8d2793Of(key)!.level)
    const hit = Object.keys(R8D2793).find((k) => r8d2793Level(k) >= 3)!
    expect(isR8D2793(hit)).toBe(true)
    expect(isR8D2793('nope')).toBe(false)
  })

  it('r8d2793Line 含文字', () => {
    const key = Object.keys(R8D2793)[0]
    expect(r8d2793Line(key)).toContain(r8d2793Of(key)!.text)
  })
})
