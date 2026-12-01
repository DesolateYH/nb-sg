import { describe, it, expect } from 'vitest'
import { R8D2152, r8d2152Of, r8d2152Line, r8d2152Level, isR8D2152, r8d2152Ids } from '../shared/social/npcR8d2152'

describe('NPC 耿直姿', () => {
  it('每人都有耿直姿记录', () => {
    for (const key of Object.keys(R8D2152)) {
      const v = r8d2152Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2152Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2152)[0]
    const v = r8d2152Of(key)!
    v.text = '污染'
    expect(r8d2152Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2152Of(bad)).toBeNull()
      expect(r8d2152Line(bad)).toBe('')
      expect(r8d2152Level(bad)).toBe(0)
      expect(isR8D2152(bad)).toBe(false)
    }
  })

  it('r8d2152Ids 与表键一致', () => {
    expect(r8d2152Ids()).toEqual(Object.keys(R8D2152))
  })

  it('r8d2152Level / isR8D2152 一致', () => {
    for (const key of Object.keys(R8D2152)) expect(r8d2152Level(key)).toBe(r8d2152Of(key)!.level)
    const hit = Object.keys(R8D2152).find((k) => r8d2152Level(k) >= 2)!
    expect(isR8D2152(hit)).toBe(true)
    expect(isR8D2152('nope')).toBe(false)
  })

  it('r8d2152Line 含文字', () => {
    const key = Object.keys(R8D2152)[0]
    expect(r8d2152Line(key)).toContain(r8d2152Of(key)!.text)
  })
})
