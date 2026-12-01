import { describe, it, expect } from 'vitest'
import { R8D2401, r8d2401Of, r8d2401Line, r8d2401Level, isR8D2401, r8d2401Ids } from '../shared/social/npcR8d2401'

describe('NPC 聪慧魄', () => {
  it('每人都有聪慧魄记录', () => {
    for (const key of Object.keys(R8D2401)) {
      const v = r8d2401Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2401Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2401)[0]
    const v = r8d2401Of(key)!
    v.text = '污染'
    expect(r8d2401Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2401Of(bad)).toBeNull()
      expect(r8d2401Line(bad)).toBe('')
      expect(r8d2401Level(bad)).toBe(0)
      expect(isR8D2401(bad)).toBe(false)
    }
  })

  it('r8d2401Ids 与表键一致', () => {
    expect(r8d2401Ids()).toEqual(Object.keys(R8D2401))
  })

  it('r8d2401Level / isR8D2401 一致', () => {
    for (const key of Object.keys(R8D2401)) expect(r8d2401Level(key)).toBe(r8d2401Of(key)!.level)
    const hit = Object.keys(R8D2401).find((k) => r8d2401Level(k) >= 1)!
    expect(isR8D2401(hit)).toBe(true)
    expect(isR8D2401('nope')).toBe(false)
  })

  it('r8d2401Line 含文字', () => {
    const key = Object.keys(R8D2401)[0]
    expect(r8d2401Line(key)).toContain(r8d2401Of(key)!.text)
  })
})
