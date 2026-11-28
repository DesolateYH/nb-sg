import { describe, it, expect } from 'vitest'
import { R8D0120, r8d0120Of, r8d0120Line, r8d0120Level, isR8D0120, r8d0120Ids } from '../shared/social/npcR8d0120'

describe('NPC 刻苦感', () => {
  it('每人都有刻苦感记录', () => {
    for (const key of Object.keys(R8D0120)) {
      const v = r8d0120Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0120Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0120)[0]
    const v = r8d0120Of(key)!
    v.text = '污染'
    expect(r8d0120Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0120Of(bad)).toBeNull()
      expect(r8d0120Line(bad)).toBe('')
      expect(r8d0120Level(bad)).toBe(0)
      expect(isR8D0120(bad)).toBe(false)
    }
  })

  it('r8d0120Ids 与表键一致', () => {
    expect(r8d0120Ids()).toEqual(Object.keys(R8D0120))
  })

  it('r8d0120Level / isR8D0120 一致', () => {
    for (const key of Object.keys(R8D0120)) expect(r8d0120Level(key)).toBe(r8d0120Of(key)!.level)
    const hit = Object.keys(R8D0120).find((k) => r8d0120Level(k) >= 5)!
    expect(isR8D0120(hit)).toBe(true)
    expect(isR8D0120('nope')).toBe(false)
  })

  it('r8d0120Line 含文字', () => {
    const key = Object.keys(R8D0120)[0]
    expect(r8d0120Line(key)).toContain(r8d0120Of(key)!.text)
  })
})
