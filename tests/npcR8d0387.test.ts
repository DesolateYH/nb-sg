import { describe, it, expect } from 'vitest'
import { R8D0387, r8d0387Of, r8d0387Line, r8d0387Level, isR8D0387, r8d0387Ids } from '../shared/social/npcR8d0387'

describe('NPC 廉洁心', () => {
  it('每人都有廉洁心记录', () => {
    for (const key of Object.keys(R8D0387)) {
      const v = r8d0387Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0387Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0387)[0]
    const v = r8d0387Of(key)!
    v.text = '污染'
    expect(r8d0387Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0387Of(bad)).toBeNull()
      expect(r8d0387Line(bad)).toBe('')
      expect(r8d0387Level(bad)).toBe(0)
      expect(isR8D0387(bad)).toBe(false)
    }
  })

  it('r8d0387Ids 与表键一致', () => {
    expect(r8d0387Ids()).toEqual(Object.keys(R8D0387))
  })

  it('r8d0387Level / isR8D0387 一致', () => {
    for (const key of Object.keys(R8D0387)) expect(r8d0387Level(key)).toBe(r8d0387Of(key)!.level)
    const hit = Object.keys(R8D0387).find((k) => r8d0387Level(k) >= 2)!
    expect(isR8D0387(hit)).toBe(true)
    expect(isR8D0387('nope')).toBe(false)
  })

  it('r8d0387Line 含文字', () => {
    const key = Object.keys(R8D0387)[0]
    expect(r8d0387Line(key)).toContain(r8d0387Of(key)!.text)
  })
})
