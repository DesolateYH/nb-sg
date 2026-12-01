import { describe, it, expect } from 'vitest'
import { R8D2886, r8d2886Of, r8d2886Line, r8d2886Level, isR8D2886, r8d2886Ids } from '../shared/social/npcR8d2886'

describe('NPC 节约肃', () => {
  it('每人都有节约肃记录', () => {
    for (const key of Object.keys(R8D2886)) {
      const v = r8d2886Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2886Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2886)[0]
    const v = r8d2886Of(key)!
    v.text = '污染'
    expect(r8d2886Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2886Of(bad)).toBeNull()
      expect(r8d2886Line(bad)).toBe('')
      expect(r8d2886Level(bad)).toBe(0)
      expect(isR8D2886(bad)).toBe(false)
    }
  })

  it('r8d2886Ids 与表键一致', () => {
    expect(r8d2886Ids()).toEqual(Object.keys(R8D2886))
  })

  it('r8d2886Level / isR8D2886 一致', () => {
    for (const key of Object.keys(R8D2886)) expect(r8d2886Level(key)).toBe(r8d2886Of(key)!.level)
    const hit = Object.keys(R8D2886).find((k) => r8d2886Level(k) >= 1)!
    expect(isR8D2886(hit)).toBe(true)
    expect(isR8D2886('nope')).toBe(false)
  })

  it('r8d2886Line 含文字', () => {
    const key = Object.keys(R8D2886)[0]
    expect(r8d2886Line(key)).toContain(r8d2886Of(key)!.text)
  })
})
