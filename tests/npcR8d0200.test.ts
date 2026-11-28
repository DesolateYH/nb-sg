import { describe, it, expect } from 'vitest'
import { R8D0200, r8d0200Of, r8d0200Line, r8d0200Level, isR8D0200, r8d0200Ids } from '../shared/social/npcR8d0200'

describe('NPC 灵巧感', () => {
  it('每人都有灵巧感记录', () => {
    for (const key of Object.keys(R8D0200)) {
      const v = r8d0200Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0200Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0200)[0]
    const v = r8d0200Of(key)!
    v.text = '污染'
    expect(r8d0200Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0200Of(bad)).toBeNull()
      expect(r8d0200Line(bad)).toBe('')
      expect(r8d0200Level(bad)).toBe(0)
      expect(isR8D0200(bad)).toBe(false)
    }
  })

  it('r8d0200Ids 与表键一致', () => {
    expect(r8d0200Ids()).toEqual(Object.keys(R8D0200))
  })

  it('r8d0200Level / isR8D0200 一致', () => {
    for (const key of Object.keys(R8D0200)) expect(r8d0200Level(key)).toBe(r8d0200Of(key)!.level)
    const hit = Object.keys(R8D0200).find((k) => r8d0200Level(k) >= 5)!
    expect(isR8D0200(hit)).toBe(true)
    expect(isR8D0200('nope')).toBe(false)
  })

  it('r8d0200Line 含文字', () => {
    const key = Object.keys(R8D0200)[0]
    expect(r8d0200Line(key)).toContain(r8d0200Of(key)!.text)
  })
})
