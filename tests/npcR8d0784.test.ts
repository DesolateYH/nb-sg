import { describe, it, expect } from 'vitest'
import { R8D0784, r8d0784Of, r8d0784Line, r8d0784Level, isR8D0784, r8d0784Ids } from '../shared/social/npcR8d0784'

describe('NPC 朴素骨', () => {
  it('每人都有朴素骨记录', () => {
    for (const key of Object.keys(R8D0784)) {
      const v = r8d0784Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0784Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0784)[0]
    const v = r8d0784Of(key)!
    v.text = '污染'
    expect(r8d0784Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0784Of(bad)).toBeNull()
      expect(r8d0784Line(bad)).toBe('')
      expect(r8d0784Level(bad)).toBe(0)
      expect(isR8D0784(bad)).toBe(false)
    }
  })

  it('r8d0784Ids 与表键一致', () => {
    expect(r8d0784Ids()).toEqual(Object.keys(R8D0784))
  })

  it('r8d0784Level / isR8D0784 一致', () => {
    for (const key of Object.keys(R8D0784)) expect(r8d0784Level(key)).toBe(r8d0784Of(key)!.level)
    const hit = Object.keys(R8D0784).find((k) => r8d0784Level(k) >= 4)!
    expect(isR8D0784(hit)).toBe(true)
    expect(isR8D0784('nope')).toBe(false)
  })

  it('r8d0784Line 含文字', () => {
    const key = Object.keys(R8D0784)[0]
    expect(r8d0784Line(key)).toContain(r8d0784Of(key)!.text)
  })
})
