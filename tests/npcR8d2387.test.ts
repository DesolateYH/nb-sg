import { describe, it, expect } from 'vitest'
import { R8D2387, r8d2387Of, r8d2387Line, r8d2387Level, isR8D2387, r8d2387Ids } from '../shared/social/npcR8d2387'

describe('NPC 廉洁魂', () => {
  it('每人都有廉洁魂记录', () => {
    for (const key of Object.keys(R8D2387)) {
      const v = r8d2387Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2387Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2387)[0]
    const v = r8d2387Of(key)!
    v.text = '污染'
    expect(r8d2387Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2387Of(bad)).toBeNull()
      expect(r8d2387Line(bad)).toBe('')
      expect(r8d2387Level(bad)).toBe(0)
      expect(isR8D2387(bad)).toBe(false)
    }
  })

  it('r8d2387Ids 与表键一致', () => {
    expect(r8d2387Ids()).toEqual(Object.keys(R8D2387))
  })

  it('r8d2387Level / isR8D2387 一致', () => {
    for (const key of Object.keys(R8D2387)) expect(r8d2387Level(key)).toBe(r8d2387Of(key)!.level)
    const hit = Object.keys(R8D2387).find((k) => r8d2387Level(k) >= 2)!
    expect(isR8D2387(hit)).toBe(true)
    expect(isR8D2387('nope')).toBe(false)
  })

  it('r8d2387Line 含文字', () => {
    const key = Object.keys(R8D2387)[0]
    expect(r8d2387Line(key)).toContain(r8d2387Of(key)!.text)
  })
})
