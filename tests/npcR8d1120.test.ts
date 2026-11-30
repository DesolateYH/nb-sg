import { describe, it, expect } from 'vitest'
import { R8D1120, r8d1120Of, r8d1120Line, r8d1120Level, isR8D1120, r8d1120Ids } from '../shared/social/npcR8d1120'

describe('NPC 刻苦情', () => {
  it('每人都有刻苦情记录', () => {
    for (const key of Object.keys(R8D1120)) {
      const v = r8d1120Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1120Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1120)[0]
    const v = r8d1120Of(key)!
    v.text = '污染'
    expect(r8d1120Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1120Of(bad)).toBeNull()
      expect(r8d1120Line(bad)).toBe('')
      expect(r8d1120Level(bad)).toBe(0)
      expect(isR8D1120(bad)).toBe(false)
    }
  })

  it('r8d1120Ids 与表键一致', () => {
    expect(r8d1120Ids()).toEqual(Object.keys(R8D1120))
  })

  it('r8d1120Level / isR8D1120 一致', () => {
    for (const key of Object.keys(R8D1120)) expect(r8d1120Level(key)).toBe(r8d1120Of(key)!.level)
    const hit = Object.keys(R8D1120).find((k) => r8d1120Level(k) >= 5)!
    expect(isR8D1120(hit)).toBe(true)
    expect(isR8D1120('nope')).toBe(false)
  })

  it('r8d1120Line 含文字', () => {
    const key = Object.keys(R8D1120)[0]
    expect(r8d1120Line(key)).toContain(r8d1120Of(key)!.text)
  })
})
