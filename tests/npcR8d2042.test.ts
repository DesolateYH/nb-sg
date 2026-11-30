import { describe, it, expect } from 'vitest'
import { R8D2042, r8d2042Of, r8d2042Line, r8d2042Level, isR8D2042, r8d2042Ids } from '../shared/social/npcR8d2042'

describe('NPC 虚心风', () => {
  it('每人都有虚心风记录', () => {
    for (const key of Object.keys(R8D2042)) {
      const v = r8d2042Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2042Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2042)[0]
    const v = r8d2042Of(key)!
    v.text = '污染'
    expect(r8d2042Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2042Of(bad)).toBeNull()
      expect(r8d2042Line(bad)).toBe('')
      expect(r8d2042Level(bad)).toBe(0)
      expect(isR8D2042(bad)).toBe(false)
    }
  })

  it('r8d2042Ids 与表键一致', () => {
    expect(r8d2042Ids()).toEqual(Object.keys(R8D2042))
  })

  it('r8d2042Level / isR8D2042 一致', () => {
    for (const key of Object.keys(R8D2042)) expect(r8d2042Level(key)).toBe(r8d2042Of(key)!.level)
    const hit = Object.keys(R8D2042).find((k) => r8d2042Level(k) >= 2)!
    expect(isR8D2042(hit)).toBe(true)
    expect(isR8D2042('nope')).toBe(false)
  })

  it('r8d2042Line 含文字', () => {
    const key = Object.keys(R8D2042)[0]
    expect(r8d2042Line(key)).toContain(r8d2042Of(key)!.text)
  })
})
