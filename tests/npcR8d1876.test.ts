import { describe, it, expect } from 'vitest'
import { R8D1876, r8d1876Of, r8d1876Line, r8d1876Level, isR8D1876, r8d1876Ids } from '../shared/social/npcR8d1876'

describe('NPC 直率格', () => {
  it('每人都有直率格记录', () => {
    for (const key of Object.keys(R8D1876)) {
      const v = r8d1876Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1876Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1876)[0]
    const v = r8d1876Of(key)!
    v.text = '污染'
    expect(r8d1876Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1876Of(bad)).toBeNull()
      expect(r8d1876Line(bad)).toBe('')
      expect(r8d1876Level(bad)).toBe(0)
      expect(isR8D1876(bad)).toBe(false)
    }
  })

  it('r8d1876Ids 与表键一致', () => {
    expect(r8d1876Ids()).toEqual(Object.keys(R8D1876))
  })

  it('r8d1876Level / isR8D1876 一致', () => {
    for (const key of Object.keys(R8D1876)) expect(r8d1876Level(key)).toBe(r8d1876Of(key)!.level)
    const hit = Object.keys(R8D1876).find((k) => r8d1876Level(k) >= 1)!
    expect(isR8D1876(hit)).toBe(true)
    expect(isR8D1876('nope')).toBe(false)
  })

  it('r8d1876Line 含文字', () => {
    const key = Object.keys(R8D1876)[0]
    expect(r8d1876Line(key)).toContain(r8d1876Of(key)!.text)
  })
})
