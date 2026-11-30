import { describe, it, expect } from 'vitest'
import { R8D1278, r8d1278Of, r8d1278Line, r8d1278Level, isR8D1278, r8d1278Ids } from '../shared/social/npcR8d1278'

describe('NPC 真诚意', () => {
  it('每人都有真诚意记录', () => {
    for (const key of Object.keys(R8D1278)) {
      const v = r8d1278Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1278Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1278)[0]
    const v = r8d1278Of(key)!
    v.text = '污染'
    expect(r8d1278Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1278Of(bad)).toBeNull()
      expect(r8d1278Line(bad)).toBe('')
      expect(r8d1278Level(bad)).toBe(0)
      expect(isR8D1278(bad)).toBe(false)
    }
  })

  it('r8d1278Ids 与表键一致', () => {
    expect(r8d1278Ids()).toEqual(Object.keys(R8D1278))
  })

  it('r8d1278Level / isR8D1278 一致', () => {
    for (const key of Object.keys(R8D1278)) expect(r8d1278Level(key)).toBe(r8d1278Of(key)!.level)
    const hit = Object.keys(R8D1278).find((k) => r8d1278Level(k) >= 3)!
    expect(isR8D1278(hit)).toBe(true)
    expect(isR8D1278('nope')).toBe(false)
  })

  it('r8d1278Line 含文字', () => {
    const key = Object.keys(R8D1278)[0]
    expect(r8d1278Line(key)).toContain(r8d1278Of(key)!.text)
  })
})
