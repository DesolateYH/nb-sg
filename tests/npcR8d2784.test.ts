import { describe, it, expect } from 'vitest'
import { R8D2784, r8d2784Of, r8d2784Line, r8d2784Level, isR8D2784, r8d2784Ids } from '../shared/social/npcR8d2784'

describe('NPC 朴素朗', () => {
  it('每人都有朴素朗记录', () => {
    for (const key of Object.keys(R8D2784)) {
      const v = r8d2784Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2784Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2784)[0]
    const v = r8d2784Of(key)!
    v.text = '污染'
    expect(r8d2784Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2784Of(bad)).toBeNull()
      expect(r8d2784Line(bad)).toBe('')
      expect(r8d2784Level(bad)).toBe(0)
      expect(isR8D2784(bad)).toBe(false)
    }
  })

  it('r8d2784Ids 与表键一致', () => {
    expect(r8d2784Ids()).toEqual(Object.keys(R8D2784))
  })

  it('r8d2784Level / isR8D2784 一致', () => {
    for (const key of Object.keys(R8D2784)) expect(r8d2784Level(key)).toBe(r8d2784Of(key)!.level)
    const hit = Object.keys(R8D2784).find((k) => r8d2784Level(k) >= 4)!
    expect(isR8D2784(hit)).toBe(true)
    expect(isR8D2784('nope')).toBe(false)
  })

  it('r8d2784Line 含文字', () => {
    const key = Object.keys(R8D2784)[0]
    expect(r8d2784Line(key)).toContain(r8d2784Of(key)!.text)
  })
})
