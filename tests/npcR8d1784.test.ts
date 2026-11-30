import { describe, it, expect } from 'vitest'
import { R8D1784, r8d1784Of, r8d1784Line, r8d1784Level, isR8D1784, r8d1784Ids } from '../shared/social/npcR8d1784'

describe('NPC 朴素品', () => {
  it('每人都有朴素品记录', () => {
    for (const key of Object.keys(R8D1784)) {
      const v = r8d1784Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1784Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1784)[0]
    const v = r8d1784Of(key)!
    v.text = '污染'
    expect(r8d1784Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1784Of(bad)).toBeNull()
      expect(r8d1784Line(bad)).toBe('')
      expect(r8d1784Level(bad)).toBe(0)
      expect(isR8D1784(bad)).toBe(false)
    }
  })

  it('r8d1784Ids 与表键一致', () => {
    expect(r8d1784Ids()).toEqual(Object.keys(R8D1784))
  })

  it('r8d1784Level / isR8D1784 一致', () => {
    for (const key of Object.keys(R8D1784)) expect(r8d1784Level(key)).toBe(r8d1784Of(key)!.level)
    const hit = Object.keys(R8D1784).find((k) => r8d1784Level(k) >= 4)!
    expect(isR8D1784(hit)).toBe(true)
    expect(isR8D1784('nope')).toBe(false)
  })

  it('r8d1784Line 含文字', () => {
    const key = Object.keys(R8D1784)[0]
    expect(r8d1784Line(key)).toContain(r8d1784Of(key)!.text)
  })
})
