import { describe, it, expect } from 'vitest'
import { R8D2928, r8d2928Of, r8d2928Line, r8d2928Level, isR8D2928, r8d2928Ids } from '../shared/social/npcR8d2928'

describe('NPC 老实穆', () => {
  it('每人都有老实穆记录', () => {
    for (const key of Object.keys(R8D2928)) {
      const v = r8d2928Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2928Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2928)[0]
    const v = r8d2928Of(key)!
    v.text = '污染'
    expect(r8d2928Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2928Of(bad)).toBeNull()
      expect(r8d2928Line(bad)).toBe('')
      expect(r8d2928Level(bad)).toBe(0)
      expect(isR8D2928(bad)).toBe(false)
    }
  })

  it('r8d2928Ids 与表键一致', () => {
    expect(r8d2928Ids()).toEqual(Object.keys(R8D2928))
  })

  it('r8d2928Level / isR8D2928 一致', () => {
    for (const key of Object.keys(R8D2928)) expect(r8d2928Level(key)).toBe(r8d2928Of(key)!.level)
    const hit = Object.keys(R8D2928).find((k) => r8d2928Level(k) >= 3)!
    expect(isR8D2928(hit)).toBe(true)
    expect(isR8D2928('nope')).toBe(false)
  })

  it('r8d2928Line 含文字', () => {
    const key = Object.keys(R8D2928)[0]
    expect(r8d2928Line(key)).toContain(r8d2928Of(key)!.text)
  })
})
