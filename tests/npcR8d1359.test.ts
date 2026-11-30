import { describe, it, expect } from 'vitest'
import { R8D1359, r8d1359Of, r8d1359Line, r8d1359Level, isR8D1359, r8d1359Ids } from '../shared/social/npcR8d1359'

describe('NPC 纯真念', () => {
  it('每人都有纯真念记录', () => {
    for (const key of Object.keys(R8D1359)) {
      const v = r8d1359Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1359Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1359)[0]
    const v = r8d1359Of(key)!
    v.text = '污染'
    expect(r8d1359Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1359Of(bad)).toBeNull()
      expect(r8d1359Line(bad)).toBe('')
      expect(r8d1359Level(bad)).toBe(0)
      expect(isR8D1359(bad)).toBe(false)
    }
  })

  it('r8d1359Ids 与表键一致', () => {
    expect(r8d1359Ids()).toEqual(Object.keys(R8D1359))
  })

  it('r8d1359Level / isR8D1359 一致', () => {
    for (const key of Object.keys(R8D1359)) expect(r8d1359Level(key)).toBe(r8d1359Of(key)!.level)
    const hit = Object.keys(R8D1359).find((k) => r8d1359Level(k) >= 4)!
    expect(isR8D1359(hit)).toBe(true)
    expect(isR8D1359('nope')).toBe(false)
  })

  it('r8d1359Line 含文字', () => {
    const key = Object.keys(R8D1359)[0]
    expect(r8d1359Line(key)).toContain(r8d1359Of(key)!.text)
  })
})
