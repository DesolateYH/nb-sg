import { describe, it, expect } from 'vitest'
import { R8D1115, r8d1115Of, r8d1115Line, r8d1115Level, isR8D1115, r8d1115Ids } from '../shared/social/npcR8d1115'

describe('NPC 刚强情', () => {
  it('每人都有刚强情记录', () => {
    for (const key of Object.keys(R8D1115)) {
      const v = r8d1115Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1115Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1115)[0]
    const v = r8d1115Of(key)!
    v.text = '污染'
    expect(r8d1115Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1115Of(bad)).toBeNull()
      expect(r8d1115Line(bad)).toBe('')
      expect(r8d1115Level(bad)).toBe(0)
      expect(isR8D1115(bad)).toBe(false)
    }
  })

  it('r8d1115Ids 与表键一致', () => {
    expect(r8d1115Ids()).toEqual(Object.keys(R8D1115))
  })

  it('r8d1115Level / isR8D1115 一致', () => {
    for (const key of Object.keys(R8D1115)) expect(r8d1115Level(key)).toBe(r8d1115Of(key)!.level)
    const hit = Object.keys(R8D1115).find((k) => r8d1115Level(k) >= 5)!
    expect(isR8D1115(hit)).toBe(true)
    expect(isR8D1115('nope')).toBe(false)
  })

  it('r8d1115Line 含文字', () => {
    const key = Object.keys(R8D1115)[0]
    expect(r8d1115Line(key)).toContain(r8d1115Of(key)!.text)
  })
})
