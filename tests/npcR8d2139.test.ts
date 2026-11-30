import { describe, it, expect } from 'vitest'
import { R8D2139, r8d2139Of, r8d2139Line, r8d2139Level, isR8D2139, r8d2139Ids } from '../shared/social/npcR8d2139'

describe('NPC 温和姿', () => {
  it('每人都有温和姿记录', () => {
    for (const key of Object.keys(R8D2139)) {
      const v = r8d2139Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2139Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2139)[0]
    const v = r8d2139Of(key)!
    v.text = '污染'
    expect(r8d2139Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2139Of(bad)).toBeNull()
      expect(r8d2139Line(bad)).toBe('')
      expect(r8d2139Level(bad)).toBe(0)
      expect(isR8D2139(bad)).toBe(false)
    }
  })

  it('r8d2139Ids 与表键一致', () => {
    expect(r8d2139Ids()).toEqual(Object.keys(R8D2139))
  })

  it('r8d2139Level / isR8D2139 一致', () => {
    for (const key of Object.keys(R8D2139)) expect(r8d2139Level(key)).toBe(r8d2139Of(key)!.level)
    const hit = Object.keys(R8D2139).find((k) => r8d2139Level(k) >= 4)!
    expect(isR8D2139(hit)).toBe(true)
    expect(isR8D2139('nope')).toBe(false)
  })

  it('r8d2139Line 含文字', () => {
    const key = Object.keys(R8D2139)[0]
    expect(r8d2139Line(key)).toContain(r8d2139Of(key)!.text)
  })
})
