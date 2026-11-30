import { describe, it, expect } from 'vitest'
import { R8D1351, r8d1351Of, r8d1351Line, r8d1351Level, isR8D1351, r8d1351Ids } from '../shared/social/npcR8d1351'

describe('NPC 正直念', () => {
  it('每人都有正直念记录', () => {
    for (const key of Object.keys(R8D1351)) {
      const v = r8d1351Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1351Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1351)[0]
    const v = r8d1351Of(key)!
    v.text = '污染'
    expect(r8d1351Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1351Of(bad)).toBeNull()
      expect(r8d1351Line(bad)).toBe('')
      expect(r8d1351Level(bad)).toBe(0)
      expect(isR8D1351(bad)).toBe(false)
    }
  })

  it('r8d1351Ids 与表键一致', () => {
    expect(r8d1351Ids()).toEqual(Object.keys(R8D1351))
  })

  it('r8d1351Level / isR8D1351 一致', () => {
    for (const key of Object.keys(R8D1351)) expect(r8d1351Level(key)).toBe(r8d1351Of(key)!.level)
    const hit = Object.keys(R8D1351).find((k) => r8d1351Level(k) >= 1)!
    expect(isR8D1351(hit)).toBe(true)
    expect(isR8D1351('nope')).toBe(false)
  })

  it('r8d1351Line 含文字', () => {
    const key = Object.keys(R8D1351)[0]
    expect(r8d1351Line(key)).toContain(r8d1351Of(key)!.text)
  })
})
