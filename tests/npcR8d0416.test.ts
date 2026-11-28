import { describe, it, expect } from 'vitest'
import { R8D0416, r8d0416Of, r8d0416Line, r8d0416Level, isR8D0416, r8d0416Ids } from '../shared/social/npcR8d0416'

describe('NPC 倔强气', () => {
  it('每人都有倔强气记录', () => {
    for (const key of Object.keys(R8D0416)) {
      const v = r8d0416Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0416Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0416)[0]
    const v = r8d0416Of(key)!
    v.text = '污染'
    expect(r8d0416Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0416Of(bad)).toBeNull()
      expect(r8d0416Line(bad)).toBe('')
      expect(r8d0416Level(bad)).toBe(0)
      expect(isR8D0416(bad)).toBe(false)
    }
  })

  it('r8d0416Ids 与表键一致', () => {
    expect(r8d0416Ids()).toEqual(Object.keys(R8D0416))
  })

  it('r8d0416Level / isR8D0416 一致', () => {
    for (const key of Object.keys(R8D0416)) expect(r8d0416Level(key)).toBe(r8d0416Of(key)!.level)
    const hit = Object.keys(R8D0416).find((k) => r8d0416Level(k) >= 1)!
    expect(isR8D0416(hit)).toBe(true)
    expect(isR8D0416('nope')).toBe(false)
  })

  it('r8d0416Line 含文字', () => {
    const key = Object.keys(R8D0416)[0]
    expect(r8d0416Line(key)).toContain(r8d0416Of(key)!.text)
  })
})
