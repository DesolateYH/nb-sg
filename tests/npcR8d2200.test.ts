import { describe, it, expect } from 'vitest'
import { R8D2200, r8d2200Of, r8d2200Line, r8d2200Level, isR8D2200, r8d2200Ids } from '../shared/social/npcR8d2200'

describe('NPC 灵巧姿', () => {
  it('每人都有灵巧姿记录', () => {
    for (const key of Object.keys(R8D2200)) {
      const v = r8d2200Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2200Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2200)[0]
    const v = r8d2200Of(key)!
    v.text = '污染'
    expect(r8d2200Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2200Of(bad)).toBeNull()
      expect(r8d2200Line(bad)).toBe('')
      expect(r8d2200Level(bad)).toBe(0)
      expect(isR8D2200(bad)).toBe(false)
    }
  })

  it('r8d2200Ids 与表键一致', () => {
    expect(r8d2200Ids()).toEqual(Object.keys(R8D2200))
  })

  it('r8d2200Level / isR8D2200 一致', () => {
    for (const key of Object.keys(R8D2200)) expect(r8d2200Level(key)).toBe(r8d2200Of(key)!.level)
    const hit = Object.keys(R8D2200).find((k) => r8d2200Level(k) >= 5)!
    expect(isR8D2200(hit)).toBe(true)
    expect(isR8D2200('nope')).toBe(false)
  })

  it('r8d2200Line 含文字', () => {
    const key = Object.keys(R8D2200)[0]
    expect(r8d2200Line(key)).toContain(r8d2200Of(key)!.text)
  })
})
