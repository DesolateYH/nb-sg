import { describe, it, expect } from 'vitest'
import { R8D1387, r8d1387Of, r8d1387Line, r8d1387Level, isR8D1387, r8d1387Ids } from '../shared/social/npcR8d1387'

describe('NPC 廉洁念', () => {
  it('每人都有廉洁念记录', () => {
    for (const key of Object.keys(R8D1387)) {
      const v = r8d1387Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1387Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1387)[0]
    const v = r8d1387Of(key)!
    v.text = '污染'
    expect(r8d1387Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1387Of(bad)).toBeNull()
      expect(r8d1387Line(bad)).toBe('')
      expect(r8d1387Level(bad)).toBe(0)
      expect(isR8D1387(bad)).toBe(false)
    }
  })

  it('r8d1387Ids 与表键一致', () => {
    expect(r8d1387Ids()).toEqual(Object.keys(R8D1387))
  })

  it('r8d1387Level / isR8D1387 一致', () => {
    for (const key of Object.keys(R8D1387)) expect(r8d1387Level(key)).toBe(r8d1387Of(key)!.level)
    const hit = Object.keys(R8D1387).find((k) => r8d1387Level(k) >= 2)!
    expect(isR8D1387(hit)).toBe(true)
    expect(isR8D1387('nope')).toBe(false)
  })

  it('r8d1387Line 含文字', () => {
    const key = Object.keys(R8D1387)[0]
    expect(r8d1387Line(key)).toContain(r8d1387Of(key)!.text)
  })
})
