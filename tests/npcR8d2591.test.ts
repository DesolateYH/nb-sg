import { describe, it, expect } from 'vitest'
import { R8D2591, r8d2591Of, r8d2591Line, r8d2591Level, isR8D2591, r8d2591Ids } from '../shared/social/npcR8d2591'

describe('NPC 负责锐', () => {
  it('每人都有负责锐记录', () => {
    for (const key of Object.keys(R8D2591)) {
      const v = r8d2591Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2591Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2591)[0]
    const v = r8d2591Of(key)!
    v.text = '污染'
    expect(r8d2591Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2591Of(bad)).toBeNull()
      expect(r8d2591Line(bad)).toBe('')
      expect(r8d2591Level(bad)).toBe(0)
      expect(isR8D2591(bad)).toBe(false)
    }
  })

  it('r8d2591Ids 与表键一致', () => {
    expect(r8d2591Ids()).toEqual(Object.keys(R8D2591))
  })

  it('r8d2591Level / isR8D2591 一致', () => {
    for (const key of Object.keys(R8D2591)) expect(r8d2591Level(key)).toBe(r8d2591Of(key)!.level)
    const hit = Object.keys(R8D2591).find((k) => r8d2591Level(k) >= 1)!
    expect(isR8D2591(hit)).toBe(true)
    expect(isR8D2591('nope')).toBe(false)
  })

  it('r8d2591Line 含文字', () => {
    const key = Object.keys(R8D2591)[0]
    expect(r8d2591Line(key)).toContain(r8d2591Of(key)!.text)
  })
})
