import { describe, it, expect } from 'vitest'
import { R8D1185, r8d1185Of, r8d1185Line, r8d1185Level, isR8D1185, r8d1185Ids } from '../shared/social/npcR8d1185'

describe('NPC 节俭情', () => {
  it('每人都有节俭情记录', () => {
    for (const key of Object.keys(R8D1185)) {
      const v = r8d1185Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1185Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1185)[0]
    const v = r8d1185Of(key)!
    v.text = '污染'
    expect(r8d1185Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1185Of(bad)).toBeNull()
      expect(r8d1185Line(bad)).toBe('')
      expect(r8d1185Level(bad)).toBe(0)
      expect(isR8D1185(bad)).toBe(false)
    }
  })

  it('r8d1185Ids 与表键一致', () => {
    expect(r8d1185Ids()).toEqual(Object.keys(R8D1185))
  })

  it('r8d1185Level / isR8D1185 一致', () => {
    for (const key of Object.keys(R8D1185)) expect(r8d1185Level(key)).toBe(r8d1185Of(key)!.level)
    const hit = Object.keys(R8D1185).find((k) => r8d1185Level(k) >= 5)!
    expect(isR8D1185(hit)).toBe(true)
    expect(isR8D1185('nope')).toBe(false)
  })

  it('r8d1185Line 含文字', () => {
    const key = Object.keys(R8D1185)[0]
    expect(r8d1185Line(key)).toContain(r8d1185Of(key)!.text)
  })
})
