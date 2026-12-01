import { describe, it, expect } from 'vitest'
import { R8D2371, r8d2371Of, r8d2371Line, r8d2371Level, isR8D2371, r8d2371Ids } from '../shared/social/npcR8d2371'

describe('NPC 大胆魂', () => {
  it('每人都有大胆魂记录', () => {
    for (const key of Object.keys(R8D2371)) {
      const v = r8d2371Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2371Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2371)[0]
    const v = r8d2371Of(key)!
    v.text = '污染'
    expect(r8d2371Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2371Of(bad)).toBeNull()
      expect(r8d2371Line(bad)).toBe('')
      expect(r8d2371Level(bad)).toBe(0)
      expect(isR8D2371(bad)).toBe(false)
    }
  })

  it('r8d2371Ids 与表键一致', () => {
    expect(r8d2371Ids()).toEqual(Object.keys(R8D2371))
  })

  it('r8d2371Level / isR8D2371 一致', () => {
    for (const key of Object.keys(R8D2371)) expect(r8d2371Level(key)).toBe(r8d2371Of(key)!.level)
    const hit = Object.keys(R8D2371).find((k) => r8d2371Level(k) >= 1)!
    expect(isR8D2371(hit)).toBe(true)
    expect(isR8D2371('nope')).toBe(false)
  })

  it('r8d2371Line 含文字', () => {
    const key = Object.keys(R8D2371)[0]
    expect(r8d2371Line(key)).toContain(r8d2371Of(key)!.text)
  })
})
