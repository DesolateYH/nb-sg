import { describe, it, expect } from 'vitest'
import { R8D1816, r8d1816Of, r8d1816Line, r8d1816Level, isR8D1816, r8d1816Ids } from '../shared/social/npcR8d1816'

describe('NPC 倔强格', () => {
  it('每人都有倔强格记录', () => {
    for (const key of Object.keys(R8D1816)) {
      const v = r8d1816Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1816Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1816)[0]
    const v = r8d1816Of(key)!
    v.text = '污染'
    expect(r8d1816Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1816Of(bad)).toBeNull()
      expect(r8d1816Line(bad)).toBe('')
      expect(r8d1816Level(bad)).toBe(0)
      expect(isR8D1816(bad)).toBe(false)
    }
  })

  it('r8d1816Ids 与表键一致', () => {
    expect(r8d1816Ids()).toEqual(Object.keys(R8D1816))
  })

  it('r8d1816Level / isR8D1816 一致', () => {
    for (const key of Object.keys(R8D1816)) expect(r8d1816Level(key)).toBe(r8d1816Of(key)!.level)
    const hit = Object.keys(R8D1816).find((k) => r8d1816Level(k) >= 1)!
    expect(isR8D1816(hit)).toBe(true)
    expect(isR8D1816('nope')).toBe(false)
  })

  it('r8d1816Line 含文字', () => {
    const key = Object.keys(R8D1816)[0]
    expect(r8d1816Line(key)).toContain(r8d1816Of(key)!.text)
  })
})
