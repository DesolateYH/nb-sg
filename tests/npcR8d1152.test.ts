import { describe, it, expect } from 'vitest'
import { R8D1152, r8d1152Of, r8d1152Line, r8d1152Level, isR8D1152, r8d1152Ids } from '../shared/social/npcR8d1152'

describe('NPC 耿直情', () => {
  it('每人都有耿直情记录', () => {
    for (const key of Object.keys(R8D1152)) {
      const v = r8d1152Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1152Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1152)[0]
    const v = r8d1152Of(key)!
    v.text = '污染'
    expect(r8d1152Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1152Of(bad)).toBeNull()
      expect(r8d1152Line(bad)).toBe('')
      expect(r8d1152Level(bad)).toBe(0)
      expect(isR8D1152(bad)).toBe(false)
    }
  })

  it('r8d1152Ids 与表键一致', () => {
    expect(r8d1152Ids()).toEqual(Object.keys(R8D1152))
  })

  it('r8d1152Level / isR8D1152 一致', () => {
    for (const key of Object.keys(R8D1152)) expect(r8d1152Level(key)).toBe(r8d1152Of(key)!.level)
    const hit = Object.keys(R8D1152).find((k) => r8d1152Level(k) >= 2)!
    expect(isR8D1152(hit)).toBe(true)
    expect(isR8D1152('nope')).toBe(false)
  })

  it('r8d1152Line 含文字', () => {
    const key = Object.keys(R8D1152)[0]
    expect(r8d1152Line(key)).toContain(r8d1152Of(key)!.text)
  })
})
