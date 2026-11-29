import { describe, it, expect } from 'vitest'
import { R8D0700, r8d0700Of, r8d0700Line, r8d0700Level, isR8D0700, r8d0700Ids } from '../shared/social/npcR8d0700'

describe('NPC 灵巧韵', () => {
  it('每人都有灵巧韵记录', () => {
    for (const key of Object.keys(R8D0700)) {
      const v = r8d0700Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0700Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0700)[0]
    const v = r8d0700Of(key)!
    v.text = '污染'
    expect(r8d0700Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0700Of(bad)).toBeNull()
      expect(r8d0700Line(bad)).toBe('')
      expect(r8d0700Level(bad)).toBe(0)
      expect(isR8D0700(bad)).toBe(false)
    }
  })

  it('r8d0700Ids 与表键一致', () => {
    expect(r8d0700Ids()).toEqual(Object.keys(R8D0700))
  })

  it('r8d0700Level / isR8D0700 一致', () => {
    for (const key of Object.keys(R8D0700)) expect(r8d0700Level(key)).toBe(r8d0700Of(key)!.level)
    const hit = Object.keys(R8D0700).find((k) => r8d0700Level(k) >= 5)!
    expect(isR8D0700(hit)).toBe(true)
    expect(isR8D0700('nope')).toBe(false)
  })

  it('r8d0700Line 含文字', () => {
    const key = Object.keys(R8D0700)[0]
    expect(r8d0700Line(key)).toContain(r8d0700Of(key)!.text)
  })
})
