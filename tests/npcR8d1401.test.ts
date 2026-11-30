import { describe, it, expect } from 'vitest'
import { R8D1401, r8d1401Of, r8d1401Line, r8d1401Level, isR8D1401, r8d1401Ids } from '../shared/social/npcR8d1401'

describe('NPC 聪慧思', () => {
  it('每人都有聪慧思记录', () => {
    for (const key of Object.keys(R8D1401)) {
      const v = r8d1401Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1401Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1401)[0]
    const v = r8d1401Of(key)!
    v.text = '污染'
    expect(r8d1401Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1401Of(bad)).toBeNull()
      expect(r8d1401Line(bad)).toBe('')
      expect(r8d1401Level(bad)).toBe(0)
      expect(isR8D1401(bad)).toBe(false)
    }
  })

  it('r8d1401Ids 与表键一致', () => {
    expect(r8d1401Ids()).toEqual(Object.keys(R8D1401))
  })

  it('r8d1401Level / isR8D1401 一致', () => {
    for (const key of Object.keys(R8D1401)) expect(r8d1401Level(key)).toBe(r8d1401Of(key)!.level)
    const hit = Object.keys(R8D1401).find((k) => r8d1401Level(k) >= 1)!
    expect(isR8D1401(hit)).toBe(true)
    expect(isR8D1401('nope')).toBe(false)
  })

  it('r8d1401Line 含文字', () => {
    const key = Object.keys(R8D1401)[0]
    expect(r8d1401Line(key)).toContain(r8d1401Of(key)!.text)
  })
})
