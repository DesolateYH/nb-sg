import { describe, it, expect } from 'vitest'
import { R8D0928, r8d0928Of, r8d0928Line, r8d0928Level, isR8D0928, r8d0928Ids } from '../shared/social/npcR8d0928'

describe('NPC 老实锋', () => {
  it('每人都有老实锋记录', () => {
    for (const key of Object.keys(R8D0928)) {
      const v = r8d0928Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0928Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0928)[0]
    const v = r8d0928Of(key)!
    v.text = '污染'
    expect(r8d0928Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0928Of(bad)).toBeNull()
      expect(r8d0928Line(bad)).toBe('')
      expect(r8d0928Level(bad)).toBe(0)
      expect(isR8D0928(bad)).toBe(false)
    }
  })

  it('r8d0928Ids 与表键一致', () => {
    expect(r8d0928Ids()).toEqual(Object.keys(R8D0928))
  })

  it('r8d0928Level / isR8D0928 一致', () => {
    for (const key of Object.keys(R8D0928)) expect(r8d0928Level(key)).toBe(r8d0928Of(key)!.level)
    const hit = Object.keys(R8D0928).find((k) => r8d0928Level(k) >= 3)!
    expect(isR8D0928(hit)).toBe(true)
    expect(isR8D0928('nope')).toBe(false)
  })

  it('r8d0928Line 含文字', () => {
    const key = Object.keys(R8D0928)[0]
    expect(r8d0928Line(key)).toContain(r8d0928Of(key)!.text)
  })
})
