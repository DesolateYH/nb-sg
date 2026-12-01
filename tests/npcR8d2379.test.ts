import { describe, it, expect } from 'vitest'
import { R8D2379, r8d2379Of, r8d2379Line, r8d2379Level, isR8D2379, r8d2379Ids } from '../shared/social/npcR8d2379'

describe('NPC 细腻魂', () => {
  it('每人都有细腻魂记录', () => {
    for (const key of Object.keys(R8D2379)) {
      const v = r8d2379Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2379Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2379)[0]
    const v = r8d2379Of(key)!
    v.text = '污染'
    expect(r8d2379Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2379Of(bad)).toBeNull()
      expect(r8d2379Line(bad)).toBe('')
      expect(r8d2379Level(bad)).toBe(0)
      expect(isR8D2379(bad)).toBe(false)
    }
  })

  it('r8d2379Ids 与表键一致', () => {
    expect(r8d2379Ids()).toEqual(Object.keys(R8D2379))
  })

  it('r8d2379Level / isR8D2379 一致', () => {
    for (const key of Object.keys(R8D2379)) expect(r8d2379Level(key)).toBe(r8d2379Of(key)!.level)
    const hit = Object.keys(R8D2379).find((k) => r8d2379Level(k) >= 4)!
    expect(isR8D2379(hit)).toBe(true)
    expect(isR8D2379('nope')).toBe(false)
  })

  it('r8d2379Line 含文字', () => {
    const key = Object.keys(R8D2379)[0]
    expect(r8d2379Line(key)).toContain(r8d2379Of(key)!.text)
  })
})
