import { describe, it, expect } from 'vitest'
import { R8D0916, r8d0916Of, r8d0916Line, r8d0916Level, isR8D0916, r8d0916Ids } from '../shared/social/npcR8d0916'

describe('NPC 倔强锋', () => {
  it('每人都有倔强锋记录', () => {
    for (const key of Object.keys(R8D0916)) {
      const v = r8d0916Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0916Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0916)[0]
    const v = r8d0916Of(key)!
    v.text = '污染'
    expect(r8d0916Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0916Of(bad)).toBeNull()
      expect(r8d0916Line(bad)).toBe('')
      expect(r8d0916Level(bad)).toBe(0)
      expect(isR8D0916(bad)).toBe(false)
    }
  })

  it('r8d0916Ids 与表键一致', () => {
    expect(r8d0916Ids()).toEqual(Object.keys(R8D0916))
  })

  it('r8d0916Level / isR8D0916 一致', () => {
    for (const key of Object.keys(R8D0916)) expect(r8d0916Level(key)).toBe(r8d0916Of(key)!.level)
    const hit = Object.keys(R8D0916).find((k) => r8d0916Level(k) >= 1)!
    expect(isR8D0916(hit)).toBe(true)
    expect(isR8D0916('nope')).toBe(false)
  })

  it('r8d0916Line 含文字', () => {
    const key = Object.keys(R8D0916)[0]
    expect(r8d0916Line(key)).toContain(r8d0916Of(key)!.text)
  })
})
