import { describe, it, expect } from 'vitest'
import { R8D1077, r8d1077Of, r8d1077Line, r8d1077Level, isR8D1077, r8d1077Ids } from '../shared/social/npcR8d1077'

describe('NPC 坦率志', () => {
  it('每人都有坦率志记录', () => {
    for (const key of Object.keys(R8D1077)) {
      const v = r8d1077Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1077Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1077)[0]
    const v = r8d1077Of(key)!
    v.text = '污染'
    expect(r8d1077Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1077Of(bad)).toBeNull()
      expect(r8d1077Line(bad)).toBe('')
      expect(r8d1077Level(bad)).toBe(0)
      expect(isR8D1077(bad)).toBe(false)
    }
  })

  it('r8d1077Ids 与表键一致', () => {
    expect(r8d1077Ids()).toEqual(Object.keys(R8D1077))
  })

  it('r8d1077Level / isR8D1077 一致', () => {
    for (const key of Object.keys(R8D1077)) expect(r8d1077Level(key)).toBe(r8d1077Of(key)!.level)
    const hit = Object.keys(R8D1077).find((k) => r8d1077Level(k) >= 2)!
    expect(isR8D1077(hit)).toBe(true)
    expect(isR8D1077('nope')).toBe(false)
  })

  it('r8d1077Line 含文字', () => {
    const key = Object.keys(R8D1077)[0]
    expect(r8d1077Line(key)).toContain(r8d1077Of(key)!.text)
  })
})
