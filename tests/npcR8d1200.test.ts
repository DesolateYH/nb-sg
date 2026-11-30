import { describe, it, expect } from 'vitest'
import { R8D1200, r8d1200Of, r8d1200Line, r8d1200Level, isR8D1200, r8d1200Ids } from '../shared/social/npcR8d1200'

describe('NPC 灵巧情', () => {
  it('每人都有灵巧情记录', () => {
    for (const key of Object.keys(R8D1200)) {
      const v = r8d1200Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1200Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1200)[0]
    const v = r8d1200Of(key)!
    v.text = '污染'
    expect(r8d1200Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1200Of(bad)).toBeNull()
      expect(r8d1200Line(bad)).toBe('')
      expect(r8d1200Level(bad)).toBe(0)
      expect(isR8D1200(bad)).toBe(false)
    }
  })

  it('r8d1200Ids 与表键一致', () => {
    expect(r8d1200Ids()).toEqual(Object.keys(R8D1200))
  })

  it('r8d1200Level / isR8D1200 一致', () => {
    for (const key of Object.keys(R8D1200)) expect(r8d1200Level(key)).toBe(r8d1200Of(key)!.level)
    const hit = Object.keys(R8D1200).find((k) => r8d1200Level(k) >= 5)!
    expect(isR8D1200(hit)).toBe(true)
    expect(isR8D1200('nope')).toBe(false)
  })

  it('r8d1200Line 含文字', () => {
    const key = Object.keys(R8D1200)[0]
    expect(r8d1200Line(key)).toContain(r8d1200Of(key)!.text)
  })
})
