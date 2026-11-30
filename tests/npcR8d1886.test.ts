import { describe, it, expect } from 'vitest'
import { R8D1886, r8d1886Of, r8d1886Line, r8d1886Level, isR8D1886, r8d1886Ids } from '../shared/social/npcR8d1886'

describe('NPC 节约格', () => {
  it('每人都有节约格记录', () => {
    for (const key of Object.keys(R8D1886)) {
      const v = r8d1886Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1886Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1886)[0]
    const v = r8d1886Of(key)!
    v.text = '污染'
    expect(r8d1886Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1886Of(bad)).toBeNull()
      expect(r8d1886Line(bad)).toBe('')
      expect(r8d1886Level(bad)).toBe(0)
      expect(isR8D1886(bad)).toBe(false)
    }
  })

  it('r8d1886Ids 与表键一致', () => {
    expect(r8d1886Ids()).toEqual(Object.keys(R8D1886))
  })

  it('r8d1886Level / isR8D1886 一致', () => {
    for (const key of Object.keys(R8D1886)) expect(r8d1886Level(key)).toBe(r8d1886Of(key)!.level)
    const hit = Object.keys(R8D1886).find((k) => r8d1886Level(k) >= 1)!
    expect(isR8D1886(hit)).toBe(true)
    expect(isR8D1886('nope')).toBe(false)
  })

  it('r8d1886Line 含文字', () => {
    const key = Object.keys(R8D1886)[0]
    expect(r8d1886Line(key)).toContain(r8d1886Of(key)!.text)
  })
})
