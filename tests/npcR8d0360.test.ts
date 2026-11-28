import { describe, it, expect } from 'vitest'
import { R8D0360, r8d0360Of, r8d0360Line, r8d0360Level, isR8D0360, r8d0360Ids } from '../shared/social/npcR8d0360'

describe('NPC 朴实心', () => {
  it('每人都有朴实心记录', () => {
    for (const key of Object.keys(R8D0360)) {
      const v = r8d0360Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0360Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0360)[0]
    const v = r8d0360Of(key)!
    v.text = '污染'
    expect(r8d0360Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0360Of(bad)).toBeNull()
      expect(r8d0360Line(bad)).toBe('')
      expect(r8d0360Level(bad)).toBe(0)
      expect(isR8D0360(bad)).toBe(false)
    }
  })

  it('r8d0360Ids 与表键一致', () => {
    expect(r8d0360Ids()).toEqual(Object.keys(R8D0360))
  })

  it('r8d0360Level / isR8D0360 一致', () => {
    for (const key of Object.keys(R8D0360)) expect(r8d0360Level(key)).toBe(r8d0360Of(key)!.level)
    const hit = Object.keys(R8D0360).find((k) => r8d0360Level(k) >= 5)!
    expect(isR8D0360(hit)).toBe(true)
    expect(isR8D0360('nope')).toBe(false)
  })

  it('r8d0360Line 含文字', () => {
    const key = Object.keys(R8D0360)[0]
    expect(r8d0360Line(key)).toContain(r8d0360Of(key)!.text)
  })
})
