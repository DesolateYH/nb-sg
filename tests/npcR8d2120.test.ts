import { describe, it, expect } from 'vitest'
import { R8D2120, r8d2120Of, r8d2120Line, r8d2120Level, isR8D2120, r8d2120Ids } from '../shared/social/npcR8d2120'

describe('NPC 刻苦姿', () => {
  it('每人都有刻苦姿记录', () => {
    for (const key of Object.keys(R8D2120)) {
      const v = r8d2120Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2120Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2120)[0]
    const v = r8d2120Of(key)!
    v.text = '污染'
    expect(r8d2120Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2120Of(bad)).toBeNull()
      expect(r8d2120Line(bad)).toBe('')
      expect(r8d2120Level(bad)).toBe(0)
      expect(isR8D2120(bad)).toBe(false)
    }
  })

  it('r8d2120Ids 与表键一致', () => {
    expect(r8d2120Ids()).toEqual(Object.keys(R8D2120))
  })

  it('r8d2120Level / isR8D2120 一致', () => {
    for (const key of Object.keys(R8D2120)) expect(r8d2120Level(key)).toBe(r8d2120Of(key)!.level)
    const hit = Object.keys(R8D2120).find((k) => r8d2120Level(k) >= 5)!
    expect(isR8D2120(hit)).toBe(true)
    expect(isR8D2120('nope')).toBe(false)
  })

  it('r8d2120Line 含文字', () => {
    const key = Object.keys(R8D2120)[0]
    expect(r8d2120Line(key)).toContain(r8d2120Of(key)!.text)
  })
})
