import { describe, it, expect } from 'vitest'
import { R8D1700, r8d1700Of, r8d1700Line, r8d1700Level, isR8D1700, r8d1700Ids } from '../shared/social/npcR8d1700'

describe('NPC 灵巧识', () => {
  it('每人都有灵巧识记录', () => {
    for (const key of Object.keys(R8D1700)) {
      const v = r8d1700Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1700Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1700)[0]
    const v = r8d1700Of(key)!
    v.text = '污染'
    expect(r8d1700Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1700Of(bad)).toBeNull()
      expect(r8d1700Line(bad)).toBe('')
      expect(r8d1700Level(bad)).toBe(0)
      expect(isR8D1700(bad)).toBe(false)
    }
  })

  it('r8d1700Ids 与表键一致', () => {
    expect(r8d1700Ids()).toEqual(Object.keys(R8D1700))
  })

  it('r8d1700Level / isR8D1700 一致', () => {
    for (const key of Object.keys(R8D1700)) expect(r8d1700Level(key)).toBe(r8d1700Of(key)!.level)
    const hit = Object.keys(R8D1700).find((k) => r8d1700Level(k) >= 5)!
    expect(isR8D1700(hit)).toBe(true)
    expect(isR8D1700('nope')).toBe(false)
  })

  it('r8d1700Line 含文字', () => {
    const key = Object.keys(R8D1700)[0]
    expect(r8d1700Line(key)).toContain(r8d1700Of(key)!.text)
  })
})
