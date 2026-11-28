import { describe, it, expect } from 'vitest'
import { R8D0077, r8d0077Of, r8d0077Line, r8d0077Level, isR8D0077, r8d0077Ids } from '../shared/social/npcR8d0077'

describe('NPC 坦率度', () => {
  it('每人都有坦率度记录', () => {
    for (const key of Object.keys(R8D0077)) {
      const v = r8d0077Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0077Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0077)[0]
    const v = r8d0077Of(key)!
    v.text = '污染'
    expect(r8d0077Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0077Of(bad)).toBeNull()
      expect(r8d0077Line(bad)).toBe('')
      expect(r8d0077Level(bad)).toBe(0)
      expect(isR8D0077(bad)).toBe(false)
    }
  })

  it('r8d0077Ids 与表键一致', () => {
    expect(r8d0077Ids()).toEqual(Object.keys(R8D0077))
  })

  it('r8d0077Level / isR8D0077 一致', () => {
    for (const key of Object.keys(R8D0077)) expect(r8d0077Level(key)).toBe(r8d0077Of(key)!.level)
    const hit = Object.keys(R8D0077).find((k) => r8d0077Level(k) >= 2)!
    expect(isR8D0077(hit)).toBe(true)
    expect(isR8D0077('nope')).toBe(false)
  })

  it('r8d0077Line 含文字', () => {
    const key = Object.keys(R8D0077)[0]
    expect(r8d0077Line(key)).toContain(r8d0077Of(key)!.text)
  })
})
