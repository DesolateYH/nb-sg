import { describe, it, expect } from 'vitest'
import { R8D2892, r8d2892Of, r8d2892Line, r8d2892Level, isR8D2892, r8d2892Ids } from '../shared/social/npcR8d2892'

describe('NPC 担当肃', () => {
  it('每人都有担当肃记录', () => {
    for (const key of Object.keys(R8D2892)) {
      const v = r8d2892Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2892Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2892)[0]
    const v = r8d2892Of(key)!
    v.text = '污染'
    expect(r8d2892Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2892Of(bad)).toBeNull()
      expect(r8d2892Line(bad)).toBe('')
      expect(r8d2892Level(bad)).toBe(0)
      expect(isR8D2892(bad)).toBe(false)
    }
  })

  it('r8d2892Ids 与表键一致', () => {
    expect(r8d2892Ids()).toEqual(Object.keys(R8D2892))
  })

  it('r8d2892Level / isR8D2892 一致', () => {
    for (const key of Object.keys(R8D2892)) expect(r8d2892Level(key)).toBe(r8d2892Of(key)!.level)
    const hit = Object.keys(R8D2892).find((k) => r8d2892Level(k) >= 2)!
    expect(isR8D2892(hit)).toBe(true)
    expect(isR8D2892('nope')).toBe(false)
  })

  it('r8d2892Line 含文字', () => {
    const key = Object.keys(R8D2892)[0]
    expect(r8d2892Line(key)).toContain(r8d2892Of(key)!.text)
  })
})
