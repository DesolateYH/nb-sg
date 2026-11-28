import { describe, it, expect } from 'vitest'
import { R8D0401, r8d0401Of, r8d0401Line, r8d0401Level, isR8D0401, r8d0401Ids } from '../shared/social/npcR8d0401'

describe('NPC 聪慧气', () => {
  it('每人都有聪慧气记录', () => {
    for (const key of Object.keys(R8D0401)) {
      const v = r8d0401Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0401Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0401)[0]
    const v = r8d0401Of(key)!
    v.text = '污染'
    expect(r8d0401Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0401Of(bad)).toBeNull()
      expect(r8d0401Line(bad)).toBe('')
      expect(r8d0401Level(bad)).toBe(0)
      expect(isR8D0401(bad)).toBe(false)
    }
  })

  it('r8d0401Ids 与表键一致', () => {
    expect(r8d0401Ids()).toEqual(Object.keys(R8D0401))
  })

  it('r8d0401Level / isR8D0401 一致', () => {
    for (const key of Object.keys(R8D0401)) expect(r8d0401Level(key)).toBe(r8d0401Of(key)!.level)
    const hit = Object.keys(R8D0401).find((k) => r8d0401Level(k) >= 1)!
    expect(isR8D0401(hit)).toBe(true)
    expect(isR8D0401('nope')).toBe(false)
  })

  it('r8d0401Line 含文字', () => {
    const key = Object.keys(R8D0401)[0]
    expect(r8d0401Line(key)).toContain(r8d0401Of(key)!.text)
  })
})
