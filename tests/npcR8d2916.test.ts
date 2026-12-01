import { describe, it, expect } from 'vitest'
import { R8D2916, r8d2916Of, r8d2916Line, r8d2916Level, isR8D2916, r8d2916Ids } from '../shared/social/npcR8d2916'

describe('NPC 倔强穆', () => {
  it('每人都有倔强穆记录', () => {
    for (const key of Object.keys(R8D2916)) {
      const v = r8d2916Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2916Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2916)[0]
    const v = r8d2916Of(key)!
    v.text = '污染'
    expect(r8d2916Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2916Of(bad)).toBeNull()
      expect(r8d2916Line(bad)).toBe('')
      expect(r8d2916Level(bad)).toBe(0)
      expect(isR8D2916(bad)).toBe(false)
    }
  })

  it('r8d2916Ids 与表键一致', () => {
    expect(r8d2916Ids()).toEqual(Object.keys(R8D2916))
  })

  it('r8d2916Level / isR8D2916 一致', () => {
    for (const key of Object.keys(R8D2916)) expect(r8d2916Level(key)).toBe(r8d2916Of(key)!.level)
    const hit = Object.keys(R8D2916).find((k) => r8d2916Level(k) >= 1)!
    expect(isR8D2916(hit)).toBe(true)
    expect(isR8D2916('nope')).toBe(false)
  })

  it('r8d2916Line 含文字', () => {
    const key = Object.keys(R8D2916)[0]
    expect(r8d2916Line(key)).toContain(r8d2916Of(key)!.text)
  })
})
