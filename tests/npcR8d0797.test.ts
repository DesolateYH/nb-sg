import { describe, it, expect } from 'vitest'
import { R8D0797, r8d0797Of, r8d0797Line, r8d0797Level, isR8D0797, r8d0797Ids } from '../shared/social/npcR8d0797'

describe('NPC 恒心骨', () => {
  it('每人都有恒心骨记录', () => {
    for (const key of Object.keys(R8D0797)) {
      const v = r8d0797Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0797Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0797)[0]
    const v = r8d0797Of(key)!
    v.text = '污染'
    expect(r8d0797Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0797Of(bad)).toBeNull()
      expect(r8d0797Line(bad)).toBe('')
      expect(r8d0797Level(bad)).toBe(0)
      expect(isR8D0797(bad)).toBe(false)
    }
  })

  it('r8d0797Ids 与表键一致', () => {
    expect(r8d0797Ids()).toEqual(Object.keys(R8D0797))
  })

  it('r8d0797Level / isR8D0797 一致', () => {
    for (const key of Object.keys(R8D0797)) expect(r8d0797Level(key)).toBe(r8d0797Of(key)!.level)
    const hit = Object.keys(R8D0797).find((k) => r8d0797Level(k) >= 2)!
    expect(isR8D0797(hit)).toBe(true)
    expect(isR8D0797('nope')).toBe(false)
  })

  it('r8d0797Line 含文字', () => {
    const key = Object.keys(R8D0797)[0]
    expect(r8d0797Line(key)).toContain(r8d0797Of(key)!.text)
  })
})
