import { describe, it, expect } from 'vitest'
import { R8D2138, r8d2138Of, r8d2138Line, r8d2138Level, isR8D2138, r8d2138Ids } from '../shared/social/npcR8d2138'

describe('NPC 和善姿', () => {
  it('每人都有和善姿记录', () => {
    for (const key of Object.keys(R8D2138)) {
      const v = r8d2138Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2138Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2138)[0]
    const v = r8d2138Of(key)!
    v.text = '污染'
    expect(r8d2138Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2138Of(bad)).toBeNull()
      expect(r8d2138Line(bad)).toBe('')
      expect(r8d2138Level(bad)).toBe(0)
      expect(isR8D2138(bad)).toBe(false)
    }
  })

  it('r8d2138Ids 与表键一致', () => {
    expect(r8d2138Ids()).toEqual(Object.keys(R8D2138))
  })

  it('r8d2138Level / isR8D2138 一致', () => {
    for (const key of Object.keys(R8D2138)) expect(r8d2138Level(key)).toBe(r8d2138Of(key)!.level)
    const hit = Object.keys(R8D2138).find((k) => r8d2138Level(k) >= 3)!
    expect(isR8D2138(hit)).toBe(true)
    expect(isR8D2138('nope')).toBe(false)
  })

  it('r8d2138Line 含文字', () => {
    const key = Object.keys(R8D2138)[0]
    expect(r8d2138Line(key)).toContain(r8d2138Of(key)!.text)
  })
})
